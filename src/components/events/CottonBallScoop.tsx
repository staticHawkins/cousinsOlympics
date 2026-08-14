"use client";

import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EventId } from "@/lib/types";
import EventShell, { RankRow } from "@/components/events/EventShell";
import CountdownTimer from "@/components/events/CountdownTimer";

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

  const allEntered = activePlayers.every((p) => {
    const s = getStatus(p.id);
    return s === "complete" || s === "dnf" || s === "skipped";
  });

  const ranking: RankRow[] = [...activePlayers]
    .map((p) => ({ player: p, status: getStatus(p.id), score: getScore(p.id) }))
    .sort((a, b) => {
      const aOut = a.status === "dnf" || a.status === "skipped";
      const bOut = b.status === "dnf" || b.status === "skipped";
      if (aOut !== bOut) return aOut ? 1 : -1;
      return b.score - a.score;
    })
    .map(({ player, status, score }) => ({
      id: player.id,
      name: player.name,
      value: status === "dnf" ? "DNF" : status === "skipped" ? "—" : String(score),
      muted: status === "dnf" || status === "skipped",
    }));

  return (
    <EventShell
      blurb="Most cotton balls into the cup in 60 seconds."
      complete={isComplete}
      ranking={ranking}
      rules={
        <>
          <p className="eyebrow text-[var(--red)] mb-1.5">How it runs</p>
          <p>
            Two at a time, spatula only. Odd player out runs solo. Everyone is ranked together
            across every heat.
          </p>
        </>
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
      {eventHeats.length === 0 && !isComplete && (
        <button
          onClick={() => generateEventHeats(EVENT_ID)}
          className="btn-ink w-full md:w-auto md:px-10 min-h-12 mb-5 rounded-none"
        >
          🎲 Generate Pairs
        </button>
      )}

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {groups.map((groupIds, gi) => (
          <div key={gi} className="panel p-4 md:p-5 h-full">
            {eventHeats.length > 0 && (
              <p className="display text-2xl text-[var(--ink)] mb-3">Heat {gi + 1}</p>
            )}
            {!isComplete && <CountdownTimer duration={60} label="60-second round" />}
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
                    className={`p-3 border-2 ${
                      isDNF || isSkipped
                        ? "bg-[var(--paper-2)] border-[var(--line)] opacity-60"
                        : "bg-[var(--paper)] border-[var(--ink)]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="display text-xl md:text-2xl text-[var(--ink)] flex-1 truncate">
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
                    </div>

                    {!isComplete && (
                      <div className="flex gap-2 mt-2.5">
                        {!isDNF && !isSkipped ? (
                          <>
                            <button
                              onClick={() => markDNF(EVENT_ID, pid)}
                              className="flex-1 min-h-9 eyebrow text-[var(--red)] border-2 border-[var(--red)] py-1.5"
                            >
                              DNF
                            </button>
                            <button
                              onClick={() => skipPlayer(EVENT_ID, pid)}
                              className="flex-1 min-h-9 eyebrow text-[#8a7550] border-2 border-[var(--line)] py-1.5"
                            >
                              Skip
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setResult(EVENT_ID, pid, 0)}
                            className="flex-1 min-h-9 eyebrow text-[var(--blue)] border-2 border-[var(--blue)] py-1.5"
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
    </EventShell>
  );
}
