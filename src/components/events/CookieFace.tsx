"use client";

import { useState } from "react";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EventId } from "@/lib/types";
import EventShell from "@/components/events/EventShell";

const EVENT_ID: EventId = "cookie-face";

export default function CookieFace() {
  const {
    players,
    heats,
    generateEventHeats,
    setHeatWinner,
    setCookieFaceFinalPlacements,
    finalizeEvent,
    events,
  } = useOlympicsStore();

  const event = events.find((e) => e.id === EVENT_ID);
  const eventHeats = heats.filter((h) => h.eventId === EVENT_ID);
  const allHeatsComplete = eventHeats.length > 0 && eventHeats.every((h) => h.completed);

  // Heat winners are the finalists pool — pick 1st, 2nd, 3rd from them
  const heatWinners = eventHeats
    .filter((h) => h.completed && h.winnerId)
    .map((h) => h.winnerId as string);
  const uniqueWinnerIds = [...new Set(heatWinners)];
  const winnerPlayers = players.filter((p) => uniqueWinnerIds.includes(p.id));

  const [first, setFirst] = useState<string>("");
  const [second, setSecond] = useState<string>("");
  const [third, setThird] = useState<string>("");
  const [finalized, setFinalized] = useState(event?.status === "complete");

  function getPlayer(id: string) {
    return players.find((p) => p.id === id);
  }

  // A small roster can produce fewer than three heat winners — rank only the
  // places that actually exist, or the event could never be finalized.
  const podiumSize = Math.min(3, winnerPlayers.length);
  const picks = [first, second, third].slice(0, podiumSize);

  function handleFinalize() {
    if (!canFinalize) return;
    setCookieFaceFinalPlacements(EVENT_ID, first, second || undefined, third || undefined);
    finalizeEvent(EVENT_ID);
    setFinalized(true);
  }

  const canFinalize =
    picks.every(Boolean) && new Set(picks).size === podiumSize && podiumSize > 0;

  const heatsDone = eventHeats.filter((h) => h.completed).length;

  const rail = (
    <div className="space-y-3">
      <div>
        <p className="eyebrow text-[var(--red)] mb-1.5">How it runs</p>
        <p>
          Oreo starts on the forehead, no hands. Winner of each heat moves on to the final, where
          you rank the top three.
        </p>
      </div>
      {eventHeats.length > 0 && (
        <div className="pt-3 border-t border-dashed" style={{ borderColor: "var(--line)" }}>
          <p className="eyebrow text-[#8a7550] mb-2">
            Finalists ({heatsDone}/{eventHeats.length} heats done)
          </p>
          {winnerPlayers.length === 0 ? (
            <p className="text-[#b6a074] text-sm">Pick a heat winner to fill this out.</p>
          ) : (
            <ul className="space-y-1">
              {winnerPlayers.map((p) => (
                <li key={p.id} className="display text-xl leading-none flex items-center gap-2">
                  <span>🏆</span> {p.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );

  const finalsPanel =
    allHeatsComplete && !finalized ? (
      <div className="panel p-4 md:p-5" style={{ backgroundColor: "var(--paper-2)" }}>
        <h3 className="display text-2xl text-[var(--ink)] mb-1">🏆 The Final</h3>
        <p className="text-sm text-[#8a7550] mb-4">Rank the heat winners.</p>

        {[
          { label: "🥇 1st Place", value: first, setter: setFirst },
          { label: "🥈 2nd Place", value: second, setter: setSecond },
          { label: "🥉 3rd Place", value: third, setter: setThird },
        ]
          .slice(0, podiumSize)
          .map(({ label, value, setter }) => (
          <div key={label} className="mb-3">
            <label className="eyebrow block text-[var(--ink)] mb-1">{label}</label>
            <select
              value={value}
              onChange={(e) => setter(e.target.value)}
              className="w-full min-h-12 border-2 border-[var(--ink)] px-3 text-base bg-[#fffaf0]"
            >
              <option value="">— Select player —</option>
              {winnerPlayers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        ))}

        <button
          onClick={handleFinalize}
          disabled={!canFinalize}
          className="btn-red w-full min-h-14 rounded-none text-base mt-2"
        >
          Finalize Event ✅
        </button>
      </div>
    ) : null;

  return (
    <EventShell
      blurb="Move the cookie from forehead to mouth — no hands."
      complete={finalized}
      rules={rail}
      footer={finalsPanel}
    >
      {finalized && (
        <div className="panel p-5 mb-5 text-center" style={{ borderColor: "var(--green)" }}>
          <p className="eyebrow text-[#8a7550] mb-2">Podium</p>
          <p className="display text-2xl md:text-3xl text-[var(--ink)]">
            🥇 {getPlayer(first)?.name} · 🥈 {getPlayer(second)?.name} · 🥉{" "}
            {getPlayer(third)?.name}
          </p>
        </div>
      )}

      {/* No heats yet */}
      {eventHeats.length === 0 && !finalized && (
        <div className="panel p-8 md:p-12 text-center">
          <div className="text-5xl md:text-6xl mb-3">🍪</div>
          <p className="display text-2xl md:text-3xl mb-1">No heats yet</p>
          <p className="text-[#8a7550] text-sm mb-6">
            Split every active player into balanced heats of 3–4.
          </p>
          <button
            onClick={() => generateEventHeats(EVENT_ID, 4)}
            className="btn-ink min-h-12 px-8 rounded-none text-base"
          >
            🎲 Generate Heats
          </button>
        </div>
      )}

      {/* Heats */}
      {eventHeats.length > 0 && !finalized && (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {eventHeats.map((heat, idx) => (
            <div key={heat.id} className="panel p-4 md:p-5 h-full">
              <div className="flex items-center justify-between mb-3">
                <span className="display text-2xl text-[var(--ink)]">Heat {idx + 1}</span>
                {heat.completed && (
                  <span
                    className="pill-complete eyebrow px-2 py-0.5"
                    style={{ fontSize: "0.58rem", letterSpacing: "0.12em" }}
                  >
                    ✅ {getPlayer(heat.winnerId!)?.name}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {heat.playerIds.map((pid) => {
                  const player = getPlayer(pid);
                  const isWinner = heat.winnerId === pid;
                  return (
                    <button
                      key={pid}
                      onClick={() => !heat.completed && setHeatWinner(heat.id, pid)}
                      disabled={heat.completed}
                      className={`w-full min-h-12 flex items-center justify-between px-4 border-2 transition-all ${
                        isWinner
                          ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                          : heat.completed
                          ? "bg-[var(--paper-2)] text-[#8a7550] border-[var(--line)]"
                          : "bg-[#fffaf0] text-[var(--ink)] border-[var(--ink)] active:translate-x-0.5 active:translate-y-0.5 hover:bg-[var(--paper-2)]"
                      }`}
                    >
                      <span className="display text-xl">{player?.name}</span>
                      {heat.completed ? (
                        isWinner ? (
                          <span className="eyebrow">🏆 Winner</span>
                        ) : (
                          <span className="text-[#8a7550]">—</span>
                        )
                      ) : (
                        <span className="eyebrow text-[#8a7550]">Tap to pick</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </EventShell>
  );
}
