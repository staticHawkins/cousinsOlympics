"use client";

import { useState } from "react";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EventId } from "@/lib/types";

const EVENT_ID: EventId = "cookie-face";

export default function CookieFace() {
  const {
    players,
    heats,
    results,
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

  function handleFinalize() {
    if (!first || !second || !third) return;
    setCookieFaceFinalPlacements(EVENT_ID, first, second, third);
    finalizeEvent(EVENT_ID);
    setFinalized(true);
  }

  const canFinalize =
    first && second && third && first !== second && second !== third && first !== third;

  return (
    <div className="px-4 py-4">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-4xl">🍪</span>
        <div>
          <h2 className="display text-3xl text-[var(--ink)]">Cookie Face</h2>
          <p className="text-[#8a7550] text-sm">Move cookie from forehead to mouth!</p>
        </div>
      </div>

      {finalized && (
        <div className="panel p-4 mb-4 text-center" style={{ borderColor: "var(--green)" }}>
          <div className="text-3xl mb-1">✅</div>
          <p className="display text-2xl" style={{ color: "var(--green)" }}>Event Complete!</p>
          <p className="text-sm text-[var(--ink)] mt-1">
            🥇 {getPlayer(first)?.name} · 🥈 {getPlayer(second)?.name} · 🥉 {getPlayer(third)?.name}
          </p>
        </div>
      )}

      {/* No heats yet */}
      {eventHeats.length === 0 && !finalized && (
        <div className="text-center py-8">
          <p className="text-[#8a7550] mb-4">No heats generated yet.</p>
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
        <div className="space-y-4 mb-6">
          <h3 className="display text-xl text-[var(--ink)]">
            Heats ({eventHeats.filter((h) => h.completed).length}/{eventHeats.length} done)
          </h3>
          {eventHeats.map((heat, idx) => (
            <div key={heat.id} className="panel p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="eyebrow text-[var(--ink)]">Heat {idx + 1}</span>
                {heat.completed && (
                  <span className="pill-complete eyebrow px-2 py-0.5" style={{ fontSize: "0.58rem", letterSpacing: "0.12em" }}>
                    ✅ Winner: {getPlayer(heat.winnerId!)?.name}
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
                          : "bg-[#fffaf0] text-[var(--ink)] border-[var(--ink)] active:translate-x-0.5 active:translate-y-0.5"
                      }`}
                    >
                      <span className="display text-xl">{player?.name}</span>
                      {heat.completed ? (
                        isWinner ? <span className="eyebrow">🏆 Winner</span> : <span className="text-[#8a7550]">—</span>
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

      {/* Finals section */}
      {allHeatsComplete && !finalized && (
        <div className="panel p-4" style={{ backgroundColor: "var(--paper-2)" }}>
          <h3 className="display text-2xl text-[var(--ink)] mb-1">🏆 Finals</h3>
          <p className="text-sm text-[#8a7550] mb-4">
            Select final placements from heat winners:
          </p>

          {[
            { label: "🥇 1st Place", value: first, setter: setFirst },
            { label: "🥈 2nd Place", value: second, setter: setSecond },
            { label: "🥉 3rd Place", value: third, setter: setThird },
          ].map(({ label, value, setter }) => (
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
      )}
    </div>
  );
}
