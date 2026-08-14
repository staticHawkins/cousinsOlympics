"use client";

import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EventId } from "@/lib/types";

const EVENT_ID: EventId = "cotton-ball-scoop";

export default function CottonBallScoop() {
  const {
    players,
    heats,
    results,
    events,
    generateEventHeats,
    setResult,
    markDNF,
    skipPlayer,
    finalizeEvent,
  } = useOlympicsStore();

  const event = events.find((e) => e.id === EVENT_ID);
  const isComplete = event?.status === "complete";
  const eventHeats = heats.filter((h) => h.eventId === EVENT_ID);
  const activePlayers = players.filter((p) => p.active);

  // If no heats, show all players ungrouped (pairs)
  const groups: string[][] =
    eventHeats.length > 0
      ? eventHeats.map((h) => h.playerIds)
      : [activePlayers.map((p) => p.id)];

  function getResult(playerId: string) {
    return results.find((r) => r.eventId === EVENT_ID && r.playerId === playerId);
  }

  function getScore(playerId: string): number {
    return getResult(playerId)?.result ?? 0;
  }

  function getStatus(playerId: string) {
    return getResult(playerId)?.status ?? "pending";
  }

  function handleIncrement(playerId: string, delta: number) {
    const current = getScore(playerId);
    const next = Math.max(0, Math.min(50, current + delta));
    setResult(EVENT_ID, playerId, next);
  }

  function handleFinalize() {
    finalizeEvent(EVENT_ID);
  }

  const allEntered = activePlayers.every((p) => {
    const s = getStatus(p.id);
    return s === "complete" || s === "dnf" || s === "skipped";
  });

  return (
    <div className="px-4 py-4">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-4xl">🫧</span>
        <div>
          <h2 className="display text-3xl text-[var(--ink)]">Cotton Ball Scoop</h2>
          <p className="text-[#8a7550] text-sm">Most cotton balls in 60 seconds wins!</p>
        </div>
      </div>

      {isComplete && (
        <div className="panel p-4 mb-4 text-center" style={{ borderColor: "var(--green)" }}>
          <p className="display text-2xl" style={{ color: "var(--green)" }}>✅ Event Complete!</p>
        </div>
      )}

      {eventHeats.length === 0 && !isComplete && (
        <button
          onClick={() => generateEventHeats(EVENT_ID)}
          className="btn-ink w-full min-h-12 mb-4 rounded-none"
        >
          🎲 Generate Pairs
        </button>
      )}

      <div className="space-y-4">
        {groups.map((groupIds, gi) => (
          <div key={gi} className="panel p-4">
            {eventHeats.length > 0 && (
              <p className="eyebrow text-[#8a7550] mb-3">
                Heat {gi + 1}
              </p>
            )}
            <div className="space-y-3">
              {groupIds.map((pid) => {
                const player = players.find((p) => p.id === pid);
                const status = getStatus(pid);
                const score = getScore(pid);
                const isDNF = status === "dnf";
                const isSkipped = status === "skipped";

                return (
                  <div
                    key={pid}
                    className={`p-3 flex items-center gap-3 border-2 ${
                      isDNF || isSkipped ? "bg-[var(--paper-2)] border-[var(--line)] opacity-60" : "bg-[var(--paper)] border-[var(--ink)]"
                    }`}
                  >
                    <span className="display text-xl text-[var(--ink)] flex-1">
                      {player?.name}
                    </span>

                    {!isDNF && !isSkipped && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleIncrement(pid, -1)}
                          disabled={isComplete}
                          className="w-11 h-11 border-2 border-[var(--ink)] bg-[#fffaf0] text-[var(--ink)] display text-2xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
                        >
                          −
                        </button>
                        <span className="display tnum w-12 text-center text-[var(--red)] text-3xl">
                          {score}
                        </span>
                        <button
                          onClick={() => handleIncrement(pid, 1)}
                          disabled={isComplete}
                          className="w-11 h-11 border-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] display text-2xl flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
                        >
                          +
                        </button>
                      </div>
                    )}

                    {isDNF && (
                      <span className="eyebrow text-[var(--red)] border border-[var(--red)] px-2 py-1">
                        DNF
                      </span>
                    )}
                    {isSkipped && (
                      <span className="eyebrow text-[#8a7550] border border-[var(--line)] px-2 py-1">
                        Skip
                      </span>
                    )}

                    {!isComplete && (
                      <div className="flex gap-1">
                        {!isDNF && !isSkipped ? (
                          <>
                            <button
                              onClick={() => markDNF(EVENT_ID, pid)}
                              className="eyebrow text-[var(--red)] border-2 border-[var(--red)] px-2 py-1"
                            >
                              DNF
                            </button>
                            <button
                              onClick={() => skipPlayer(EVENT_ID, pid)}
                              className="eyebrow text-[#8a7550] border-2 border-[var(--line)] px-2 py-1"
                            >
                              Skip
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setResult(EVENT_ID, pid, 0)}
                            className="eyebrow text-[var(--blue)] border-2 border-[var(--blue)] px-2 py-1"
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
          </div>
        ))}
      </div>

      {!isComplete && (
        <button
          onClick={handleFinalize}
          disabled={!allEntered}
          className="btn-red w-full min-h-14 rounded-none text-base mt-6"
        >
          {allEntered ? "Finalize Event ✅" : "Enter all scores first"}
        </button>
      )}
    </div>
  );
}
