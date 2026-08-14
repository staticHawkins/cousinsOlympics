"use client";

import { useState } from "react";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EventId } from "@/lib/types";
import EventShell, { RankRow } from "@/components/events/EventShell";

const EVENT_ID: EventId = "target-launch";
const ATTEMPTS = 5;
const CUP_VALUES = [
  { label: "Miss", value: 0, color: "bg-[var(--paper-3)] text-[#6f5f3d]" },
  { label: "Near 1pt", value: 1, color: "bg-[var(--gold)] text-[var(--ink)]" },
  { label: "Mid 2pt", value: 2, color: "bg-[var(--blue)] text-white" },
  { label: "Far 3pt", value: 3, color: "bg-[var(--red)] text-white" },
];

export default function TargetLaunch() {
  const { players, results, events, setResult, skipPlayer, finalizeEvent } = useOlympicsStore();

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
    return (
      results.find((r) => r.eventId === EVENT_ID && r.playerId === playerId)?.status ?? "pending"
    );
  }

  const allEntered = activePlayers.every((p) => {
    const s = getStatus(p.id);
    return s === "complete" || s === "skipped";
  });

  const ranking: RankRow[] = [...activePlayers]
    .map((p) => ({ player: p, status: getStatus(p.id), total: getTotal(p.id) }))
    .sort((a, b) => {
      const aOut = a.status === "skipped";
      const bOut = b.status === "skipped";
      if (aOut !== bOut) return aOut ? 1 : -1;
      return b.total - a.total;
    })
    .map(({ player, status, total }) => ({
      id: player.id,
      name: player.name,
      value: status === "skipped" ? "—" : String(total),
      muted: status === "skipped",
    }));

  return (
    <EventShell
      blurb="Five launches each — highest total wins."
      complete={isComplete}
      ranking={ranking}
      rules={
        <div className="space-y-3">
          <div>
            <p className="eyebrow text-[var(--red)] mb-1.5">How it runs</p>
            <p>Two at a time, spatula as the launcher. Tap the cup each cotton ball landed in.</p>
          </div>
          <div className="pt-3 border-t border-dashed" style={{ borderColor: "var(--line)" }}>
            <p className="eyebrow text-[#8a7550] mb-2">Cup values</p>
            <div className="flex gap-2 flex-wrap">
              {CUP_VALUES.map((cv) => (
                <span
                  key={cv.value}
                  className={`eyebrow px-2 py-1 border border-[var(--ink)] ${cv.color}`}
                >
                  {cv.label}
                </span>
              ))}
            </div>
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
            {allEntered ? "Finalize Event ✅" : "Enter all scores first"}
          </button>
        ) : null
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        {activePlayers.map((player) => {
          const playerAttempts = getPlayerAttempts(player.id);
          const total = getTotal(player.id);
          const status = getStatus(player.id);
          const isSkipped = status === "skipped";
          const done = allAttemptsComplete(player.id);

          return (
            <div key={player.id} className={`panel p-4 md:p-5 h-full ${isSkipped ? "opacity-60" : ""}`}>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="display text-2xl text-[var(--ink)] truncate flex-1 min-w-0">{player.name}</span>
                <div className="flex items-center gap-2 flex-shrink-0">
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
                <div className="grid grid-cols-5 gap-1.5">
                  {playerAttempts.map((val, idx) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <span
                        className="eyebrow text-center text-[#8a7550]"
                        style={{ fontSize: "0.55rem" }}
                      >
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
                                : "bg-[var(--paper-2)] text-[#8a7550] border-[var(--line)] hover:border-[var(--ink)]"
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
    </EventShell>
  );
}
