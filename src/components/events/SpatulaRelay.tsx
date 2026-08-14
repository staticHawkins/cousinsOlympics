"use client";

import { useState } from "react";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EventId } from "@/lib/types";
import EventShell, { RankRow } from "@/components/events/EventShell";
import TimerEntry from "@/components/events/TimerEntry";

const EVENT_ID: EventId = "spatula-relay";

export default function SpatulaRelay() {
  const { players, results, events, setResult, adjustResult, markDNF, skipPlayer, finalizeEvent } =
    useOlympicsStore();

  const [penaltySeconds, setPenaltySeconds] = useState(5);

  const event = events.find((e) => e.id === EVENT_ID);
  const isComplete = event?.status === "complete";
  const activePlayers = players.filter((p) => p.active);

  function getResult(playerId: string) {
    return results.find((r) => r.eventId === EVENT_ID && r.playerId === playerId);
  }

  function getTime(playerId: string): number {
    return getResult(playerId)?.result ?? 0;
  }

  function getStatus(playerId: string) {
    return getResult(playerId)?.status ?? "pending";
  }

  function handleAddPenalty(playerId: string) {
    adjustResult(EVENT_ID, playerId, penaltySeconds);
  }

  const allEntered = activePlayers.every((p) => {
    const s = getStatus(p.id);
    return s === "complete" || s === "dnf" || s === "skipped";
  });

  const ranking: RankRow[] = [...activePlayers]
    .map((p) => ({ player: p, status: getStatus(p.id), time: getTime(p.id) }))
    .sort((a, b) => {
      const aOut = a.status !== "complete" || a.time <= 0;
      const bOut = b.status !== "complete" || b.time <= 0;
      if (aOut !== bOut) return aOut ? 1 : -1;
      return a.time - b.time;
    })
    .map(({ player, status, time }) => ({
      id: player.id,
      name: player.name,
      value:
        status === "dnf"
          ? "DNF"
          : status === "skipped"
          ? "—"
          : time > 0
          ? `${time.toFixed(1)}s`
          : "·",
      muted: status !== "complete" || time <= 0,
    }));

  return (
    <EventShell
      blurb="Balance it, lap the marker, get back — lowest time wins."
      complete={isComplete}
      ranking={ranking}
      rankingLabel="Live Order · Fastest First"
      rules={
        <div className="space-y-3">
          <div>
            <p className="eyebrow text-[var(--red)] mb-1.5">How it runs</p>
            <p>
              Two at a time — each runner has their own Start/Stop clock. A drop means restart the
              attempt, or keep the run and add the penalty.
            </p>
          </div>
          <div
            className="pt-3 border-t border-dashed flex items-center gap-3"
            style={{ borderColor: "var(--line)" }}
          >
            <span className="eyebrow text-[var(--ink)]">Penalty</span>
            <button
              onClick={() => setPenaltySeconds((s) => Math.max(1, s - 1))}
              className="w-9 h-9 border-2 border-[var(--ink)] bg-[#fffaf0] text-[var(--ink)] display text-xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
            >
              −
            </button>
            <span className="display tnum text-[var(--ink)] w-10 text-center text-xl">
              {penaltySeconds}s
            </span>
            <button
              onClick={() => setPenaltySeconds((s) => s + 1)}
              className="w-9 h-9 border-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] display text-xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
            >
              +
            </button>
          </div>
        </div>
      }
      footer={
        !isComplete ? (
          <button
            onClick={() => finalizeEvent(EVENT_ID)}
            disabled={!allEntered}
            className="btn-red w-full min-h-14 rounded-none text-base"
          >
            {allEntered ? "Finalize Event ✅" : "Enter all times first"}
          </button>
        ) : null
      }
    >
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {activePlayers.map((player) => {
          const status = getStatus(player.id);
          const time = getTime(player.id);
          const isDNF = status === "dnf";
          const isSkipped = status === "skipped";

          return (
            <div
              key={player.id}
              className={`panel p-4 md:p-5 h-full ${isDNF || isSkipped ? "opacity-60" : ""}`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="display text-2xl text-[var(--ink)] truncate flex-1 min-w-0">{player.name}</span>
                <div className="flex gap-1 flex-shrink-0">
                  {isDNF && (
                    <span className="eyebrow text-[var(--red)] border border-[var(--red)] px-2 py-1">
                      DNF
                    </span>
                  )}
                  {isSkipped && (
                    <span className="eyebrow text-[#8a7550] border border-[var(--line)] px-2 py-1">
                      Skipped
                    </span>
                  )}
                  {status === "complete" && !isDNF && !isSkipped && (
                    <span className="pill-complete eyebrow px-2 py-1 tnum">
                      ✅ {time.toFixed(1)}s
                    </span>
                  )}
                </div>
              </div>

              {!isDNF && !isSkipped && (
                <TimerEntry
                  seconds={time}
                  disabled={isComplete}
                  onChange={(s) => setResult(EVENT_ID, player.id, s)}
                  onAdjust={(d) => adjustResult(EVENT_ID, player.id, d)}
                >
                  {!isComplete && (
                    <button
                      onClick={() => handleAddPenalty(player.id)}
                      className="mt-2 w-full min-h-9 eyebrow text-[var(--gold-deep)] border-2 border-[var(--gold-deep)] py-2"
                    >
                      + {penaltySeconds}s Penalty
                    </button>
                  )}
                </TimerEntry>
              )}

              {!isComplete && (
                <div className="flex gap-2 mt-2">
                  {!isDNF && !isSkipped ? (
                    <>
                      <button
                        onClick={() => markDNF(EVENT_ID, player.id)}
                        className="flex-1 min-h-9 eyebrow text-[var(--red)] border-2 border-[var(--red)] py-2"
                      >
                        Mark DNF
                      </button>
                      <button
                        onClick={() => skipPlayer(EVENT_ID, player.id)}
                        className="flex-1 min-h-9 eyebrow text-[#8a7550] border-2 border-[var(--line)] py-2"
                      >
                        Skip
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setResult(EVENT_ID, player.id, 0)}
                      className="flex-1 min-h-9 eyebrow text-[var(--blue)] border-2 border-[var(--blue)] py-2"
                    >
                      Undo
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </EventShell>
  );
}
