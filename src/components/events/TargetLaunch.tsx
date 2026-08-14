"use client";

import { useState } from "react";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EventId } from "@/lib/types";

const EVENT_ID: EventId = "target-launch";
const ATTEMPTS = 5;
const CUP_VALUES = [
  { label: "Miss", value: 0, color: "bg-[var(--paper-3)] text-[#6f5f3d]" },
  { label: "Near 1pt", value: 1, color: "bg-[var(--gold)] text-[var(--ink)]" },
  { label: "Mid 2pt", value: 2, color: "bg-[var(--blue)] text-white" },
  { label: "Far 3pt", value: 3, color: "bg-[var(--red)] text-white" },
];

export default function TargetLaunch() {
  const { players, results, events, setResult, skipPlayer, finalizeEvent } =
    useOlympicsStore();

  // Local attempt state: playerId -> attempt scores (array of 5)
  const [attempts, setAttempts] = useState<Record<string, number[]>>({});

  const event = events.find((e) => e.id === EVENT_ID);
  const isComplete = event?.status === "complete";
  const activePlayers = players.filter((p) => p.active);

  function getPlayerAttempts(playerId: string): number[] {
    return attempts[playerId] ?? Array(ATTEMPTS).fill(-1); // -1 = not yet scored
  }

  function handleSetAttempt(playerId: string, attemptIdx: number, value: number) {
    if (isComplete) return;
    const current = getPlayerAttempts(playerId);
    const updated = [...current];
    updated[attemptIdx] = value;
    const newAttempts = { ...attempts, [playerId]: updated };
    setAttempts(newAttempts);

    // Calculate total and sync to store
    const total = updated.reduce((sum, v) => sum + (v >= 0 ? v : 0), 0);
    setResult(EVENT_ID, playerId, total);
  }

  function getTotal(playerId: string): number {
    return getPlayerAttempts(playerId).reduce((sum, v) => sum + (v >= 0 ? v : 0), 0);
  }

  function allAttemptsComplete(playerId: string): boolean {
    return getPlayerAttempts(playerId).every((v) => v >= 0);
  }

  function getStatus(playerId: string) {
    return results.find((r) => r.eventId === EVENT_ID && r.playerId === playerId)?.status ?? "pending";
  }

  const allEntered = activePlayers.every((p) => {
    const s = getStatus(p.id);
    return s === "complete" || s === "skipped";
  });

  return (
    <div className="px-4 py-4">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-4xl">🎯</span>
        <div>
          <h2 className="display text-3xl text-[var(--ink)]">Target Launch</h2>
          <p className="text-[#8a7550] text-sm">5 attempts — highest total wins!</p>
        </div>
      </div>

      {isComplete && (
        <div className="panel p-4 mb-4 text-center" style={{ borderColor: "var(--green)" }}>
          <p className="display text-2xl" style={{ color: "var(--green)" }}>✅ Event Complete!</p>
        </div>
      )}

      {/* Legend */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {CUP_VALUES.map((cv) => (
          <span key={cv.value} className={`eyebrow px-2 py-1 border border-[var(--ink)] ${cv.color}`}>
            {cv.label}
          </span>
        ))}
      </div>

      <div className="space-y-4">
        {activePlayers.map((player) => {
          const playerAttempts = getPlayerAttempts(player.id);
          const total = getTotal(player.id);
          const status = getStatus(player.id);
          const isSkipped = status === "skipped";
          const done = allAttemptsComplete(player.id);

          return (
            <div
              key={player.id}
              className={`panel p-4 ${
                isSkipped ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="display text-2xl text-[var(--ink)]">{player.name}</span>
                <div className="flex items-center gap-2">
                  {isSkipped ? (
                    <>
                      <span className="eyebrow text-[#8a7550] border border-[var(--line)] px-2 py-1">
                        Skipped
                      </span>
                      {!isComplete && (
                        <button
                          onClick={() => setResult(EVENT_ID, player.id, 0)}
                          className="eyebrow text-[var(--blue)] border-2 border-[var(--blue)] px-2 py-1"
                        >
                          Undo
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <span
                        className="display tnum text-3xl"
                        style={{ color: done ? "var(--red)" : "#c3ad7f" }}
                      >
                        {total}
                      </span>
                      {!isComplete && (
                        <button
                          onClick={() => skipPlayer(EVENT_ID, player.id)}
                          className="eyebrow text-[#8a7550] border-2 border-[var(--line)] px-2 py-1"
                        >
                          Skip
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {!isSkipped && (
                <div className="grid grid-cols-5 gap-1">
                  {playerAttempts.map((val, idx) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <span className="eyebrow text-center text-[#8a7550]" style={{ fontSize: "0.55rem" }}>
                        #{idx + 1}
                      </span>
                      <div className="flex flex-col gap-1">
                        {CUP_VALUES.map((cv) => (
                          <button
                            key={cv.value}
                            onClick={() => handleSetAttempt(player.id, idx, cv.value)}
                            disabled={isComplete}
                            className={`min-h-10 display text-lg border-2 transition-all ${
                              val === cv.value
                                ? cv.color + " border-[var(--ink)] scale-105"
                                : "bg-[var(--paper-2)] text-[#8a7550] border-[var(--line)]"
                            }`}
                          >
                            {cv.value}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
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
          {allEntered ? "Finalize Event ✅" : "Enter all scores first"}
        </button>
      )}
    </div>
  );
}
