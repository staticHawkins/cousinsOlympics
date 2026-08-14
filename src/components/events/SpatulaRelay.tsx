"use client";

import { useState } from "react";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EventId } from "@/lib/types";

const EVENT_ID: EventId = "spatula-relay";

export default function SpatulaRelay() {
  const { players, results, events, setResult, markDNF, skipPlayer, finalizeEvent } =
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

  function handleTimeChange(playerId: string, value: string) {
    const parsed = parseFloat(value);
    if (isNaN(parsed) || parsed < 0) return;
    setResult(EVENT_ID, playerId, Math.round(parsed * 10) / 10);
  }

  function handleAdjust(playerId: string, delta: number) {
    const current = getTime(playerId);
    const next = Math.max(0, Math.round((current + delta) * 10) / 10);
    setResult(EVENT_ID, playerId, next);
  }

  function handleAddPenalty(playerId: string) {
    const current = getTime(playerId);
    setResult(EVENT_ID, playerId, Math.round((current + penaltySeconds) * 10) / 10);
  }

  const allEntered = activePlayers.every((p) => {
    const s = getStatus(p.id);
    return s === "complete" || s === "dnf" || s === "skipped";
  });

  return (
    <div className="px-4 py-4">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-4xl">🍳</span>
        <div>
          <h2 className="display text-3xl text-[var(--ink)]">Spatula Relay</h2>
          <p className="text-[#8a7550] text-sm">Lowest time wins!</p>
        </div>
      </div>

      {/* Penalty config */}
      <div className="panel px-4 py-3 mb-5 flex items-center gap-3" style={{ backgroundColor: "var(--paper-2)" }}>
        <span className="eyebrow text-[var(--ink)]">Penalty time:</span>
        <button
          onClick={() => setPenaltySeconds((s) => Math.max(1, s - 1))}
          className="w-9 h-9 border-2 border-[var(--ink)] bg-[#fffaf0] text-[var(--ink)] display text-xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
        >
          −
        </button>
        <span className="display tnum text-[var(--ink)] w-10 text-center text-xl">{penaltySeconds}s</span>
        <button
          onClick={() => setPenaltySeconds((s) => s + 1)}
          className="w-9 h-9 border-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] display text-xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
        >
          +
        </button>
      </div>

      {isComplete && (
        <div className="panel p-4 mb-4 text-center" style={{ borderColor: "var(--green)" }}>
          <p className="display text-2xl" style={{ color: "var(--green)" }}>✅ Event Complete!</p>
        </div>
      )}

      <div className="space-y-3">
        {activePlayers.map((player) => {
          const status = getStatus(player.id);
          const time = getTime(player.id);
          const isDNF = status === "dnf";
          const isSkipped = status === "skipped";

          return (
            <div
              key={player.id}
              className={`panel p-4 ${
                isDNF || isSkipped ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="display text-2xl text-[var(--ink)]">{player.name}</span>
                <div className="flex gap-1">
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
                <>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => handleAdjust(player.id, -0.1)}
                      disabled={isComplete}
                      className="w-11 h-11 border-2 border-[var(--ink)] bg-[#fffaf0] text-[var(--ink)] display text-2xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={time === 0 ? "" : time}
                      onChange={(e) => handleTimeChange(player.id, e.target.value)}
                      disabled={isComplete}
                      placeholder="0.0"
                      step="0.1"
                      min="0"
                      className="flex-1 min-h-11 border-2 border-[var(--ink)] px-3 text-center text-xl display tnum text-[var(--red)] bg-[#fffaf0] focus:outline-none"
                    />
                    <span className="eyebrow text-[#8a7550]">sec</span>
                    <button
                      onClick={() => handleAdjust(player.id, 0.1)}
                      disabled={isComplete}
                      className="w-11 h-11 border-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] display text-2xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
                    >
                      +
                    </button>
                  </div>
                  {!isComplete && (
                    <button
                      onClick={() => handleAddPenalty(player.id)}
                      className="mt-2 w-full min-h-9 eyebrow text-[var(--gold-deep)] border-2 border-[var(--gold-deep)] py-2"
                    >
                      + {penaltySeconds}s Penalty
                    </button>
                  )}
                </>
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

      {!isComplete && (
        <button
          onClick={() => finalizeEvent(EVENT_ID)}
          disabled={!allEntered}
          className="btn-red w-full min-h-14 rounded-none text-base mt-6"
        >
          {allEntered ? "Finalize Event ✅" : "Enter all times first"}
        </button>
      )}
    </div>
  );
}
