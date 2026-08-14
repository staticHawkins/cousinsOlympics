"use client";

import { useEffect, useRef, useState } from "react";
import { useOlympicsStore } from "@/store/useOlympicsStore";

const ROW_H = 64; // px — must match each row's height for the reorder animation

export default function EventResultsModal({ eventId }: { eventId: string }) {
  const { lastEventSummary, players, events, dismissEventSummary } =
    useOlympicsStore();

  // Only pop when a *new* summary lands for this event while we're mounted —
  // not when revisiting an already-finished event. Drive this off the store
  // subscription so no setState fires synchronously inside an effect.
  const [open, setOpen] = useState(false);
  const [animate, setAnimate] = useState(false);
  const seenTs = useRef<number | null>(
    useOlympicsStore.getState().lastEventSummary?.ts ?? null
  );

  useEffect(() => {
    const unsub = useOlympicsStore.subscribe((state) => {
      const sum = state.lastEventSummary;
      if (!sum || sum.eventId !== eventId || sum.ts === seenTs.current) return;
      seenTs.current = sum.ts;
      setOpen(true);
      setAnimate(false);
      // Kick the reorder animation one frame after the rows mount.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setAnimate(true))
      );
    });
    return unsub;
  }, [eventId]);

  if (!open || !lastEventSummary || lastEventSummary.eventId !== eventId)
    return null;

  const summary = lastEventSummary;
  const event = events.find((e) => e.id === eventId);
  const nameOf = (id?: string) => players.find((p) => p.id === id)?.name ?? "—";
  const winner = summary.winnerId;

  function close() {
    setOpen(false);
    dismissEventSummary();
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(27,23,18,0.72)" }}
      onClick={close}
    >
      {/* Capped to the viewport: banner and dismiss stay put, standings scroll. */}
      <div
        className="panel w-full max-w-md md:max-w-2xl rounded-none max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Winner banner — shrinks on short windows so more standings show */}
        <div
          className="scoreboard border-b-4 border-[var(--gold)] px-5 pt-6 pb-5 md:py-7 [@media(max-height:760px)]:py-4 text-center results-pop flex-shrink-0"
          style={{ borderColor: "var(--gold)" }}
        >
          <p className="eyebrow text-[var(--gold)]">
            {event?.icon} {event?.name ?? "Event"} — Final
          </p>
          <div className="text-5xl md:text-6xl [@media(max-height:760px)]:text-3xl mt-2 mb-1 [@media(max-height:760px)]:my-0.5">
            🥇
          </div>
          <p className="eyebrow text-[var(--paper)] opacity-70">Event Winner</p>
          <p className="display text-4xl md:text-6xl [@media(max-height:760px)]:text-4xl text-[var(--gold)] leading-none mt-1">
            {nameOf(winner)}
          </p>
        </div>

        {/* Standings */}
        <div className="px-5 md:px-8 py-4 md:py-6 flex-1 min-h-0 overflow-y-auto">
          <p className="eyebrow text-[#8a7550] mb-3">Current Standings</p>
          <div className="relative" style={{ height: summary.standings.length * ROW_H }}>
            {summary.standings.map((s) => {
              // Start each row at its OLD slot, then slide to its new one.
              const offset = animate ? 0 : (s.oldRank - s.newRank) * ROW_H;
              const moved = s.delta !== 0;
              const up = s.delta > 0;
              return (
                <div
                  key={s.playerId}
                  className="absolute left-0 right-0 flex items-center gap-3 px-2 border-b border-dashed"
                  style={{
                    top: (s.newRank - 1) * ROW_H,
                    height: ROW_H,
                    borderColor: "var(--line)",
                    transform: `translateY(${offset}px)`,
                    transition: "transform 650ms cubic-bezier(0.22,1,0.36,1)",
                  }}
                >
                  <span
                    className="display text-3xl w-8 text-center tnum"
                    style={{
                      color:
                        s.newRank === 1
                          ? "var(--gold-deep)"
                          : s.newRank === 2
                          ? "var(--blue)"
                          : s.newRank === 3
                          ? "var(--green)"
                          : "#c3ad7f",
                    }}
                  >
                    {s.newRank}
                  </span>

                  <span className="display text-2xl flex-1 leading-none text-[var(--ink)] truncate">
                    {nameOf(s.playerId)}
                  </span>

                  {/* Movement badge */}
                  <span
                    className="eyebrow tnum w-12 text-right"
                    style={{
                      color: moved
                        ? up
                          ? "var(--green)"
                          : "var(--red)"
                        : "#b6a074",
                      opacity: animate ? 1 : 0,
                      transition: "opacity 400ms ease 350ms",
                    }}
                  >
                    {moved ? `${up ? "▲" : "▼"}${Math.abs(s.delta)}` : "—"}
                  </span>

                  {/* Points earned this event */}
                  {s.eventPoints > 0 && (
                    <span
                      className="tape"
                      style={{ backgroundColor: "var(--paper-3)" }}
                    >
                      +{s.eventPoints}
                    </span>
                  )}

                  {/* Running total */}
                  <span className="display text-3xl tnum w-12 text-right text-[var(--red)]">
                    {s.totalPoints}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          className="px-5 md:px-8 py-4 md:py-5 flex-shrink-0 border-t-2"
          style={{ borderColor: "var(--line)" }}
        >
          <button
            onClick={close}
            className="btn-red w-full text-center py-4 text-lg rounded-none"
          >
            Keep Going ▸
          </button>
        </div>
      </div>
    </div>
  );
}
