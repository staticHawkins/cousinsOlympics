"use client";

import { useState } from "react";
import { useOlympicsStore } from "@/store/useOlympicsStore";

const MEDAL: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

export default function Leaderboard() {
  const { players, results, events } = useOlympicsStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPoints, setEditPoints] = useState<number>(0);

  const leaderboard = [...players]
    .filter((p) => p.active)
    .sort((a, b) => b.totalPoints - a.totalPoints);

  const completedEvents = events.filter((e) => e.status === "complete");

  function getPlayerStats(playerId: string) {
    const pr = results.filter((r) => r.playerId === playerId);
    return {
      completed: pr.filter((r) => r.status === "complete").length,
      wins: pr.filter((r) => r.placement === 1).length,
      seconds: pr.filter((r) => r.placement === 2).length,
      thirds: pr.filter((r) => r.placement === 3).length,
    };
  }

  return (
    <div className="px-4 py-4">
      <div className="flex items-baseline justify-between mb-4">
        <p className="eyebrow text-[#8a7550]">Standings</p>
        <p className="eyebrow text-[#8a7550]">
          {completedEvents.length}/{events.length} events counted
        </p>
      </div>

      {leaderboard.length === 0 ? (
        <div className="panel text-center py-14">
          <div className="text-5xl mb-3">🏅</div>
          <p className="display text-2xl">No scores yet</p>
          <p className="text-sm text-[#8a7550] mt-1">Finish an event to put a number on the board.</p>
        </div>
      ) : (
        <div className="scoreboard border-2 border-[var(--ink)]" style={{ boxShadow: "5px 5px 0 rgba(27,23,18,0.18)" }}>
          {leaderboard.map((player, idx) => {
            const rank = idx + 1;
            const stats = getPlayerStats(player.id);
            const isEditing = editingId === player.id;
            const isLeader = rank === 1;

            return (
              <div
                key={player.id}
                className="relative flex items-center gap-3 px-4 py-3 border-b"
                style={{
                  borderColor: "var(--line-ink)",
                  backgroundColor: isLeader ? "rgba(244,178,27,0.10)" : "transparent",
                }}
              >
                {/* Rank numeral */}
                <div className="w-11 flex-shrink-0 text-center">
                  <span
                    className="display text-4xl leading-none tnum"
                    style={{ color: rank <= 3 ? "var(--gold)" : "#7d6f5a" }}
                  >
                    {rank}
                  </span>
                </div>

                {/* Name + stats */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="display text-2xl text-[var(--paper)] truncate leading-none">
                      {player.name}
                    </span>
                    {MEDAL[rank] && <span className="text-lg leading-none">{MEDAL[rank]}</span>}
                  </div>
                  <div className="flex gap-2.5 text-[0.68rem] mt-1 tnum" style={{ color: "#b7a582" }}>
                    <span>{stats.completed} played</span>
                    <span>·</span>
                    <span>🥇{stats.wins}</span>
                    <span>🥈{stats.seconds}</span>
                    <span>🥉{stats.thirds}</span>
                  </div>
                </div>

                {/* dotted leader */}
                <div
                  className="hidden xs:block flex-1 border-b border-dotted self-end mb-3"
                  style={{ borderColor: "var(--line-ink)" }}
                />

                {/* Points */}
                <div className="flex-shrink-0 text-right">
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={editPoints}
                        onChange={(e) => setEditPoints(Number(e.target.value))}
                        className="w-14 border-2 border-[var(--gold)] bg-[var(--ink-2)] text-[var(--paper)] px-1 py-1 text-center font-bold text-sm tnum"
                        autoFocus
                      />
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-[var(--gold)] font-bold text-lg px-1"
                        aria-label="Save points"
                      >
                        ✓
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingId(player.id);
                        setEditPoints(player.totalPoints);
                      }}
                      className="text-right leading-none"
                      aria-label={`Edit ${player.name} points`}
                    >
                      <div className="display text-4xl leading-none tnum text-[var(--paper)]">
                        {player.totalPoints}
                      </div>
                      <div className="eyebrow text-[#8a7550] mt-0.5" style={{ fontSize: "0.55rem" }}>
                        pts
                      </div>
                    </button>
                  )}
                </div>

                {isLeader && (
                  <span
                    className="tape absolute -top-2.5 left-9 -rotate-3"
                    style={{ zIndex: 2 }}
                  >
                    Leader 👑
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {leaderboard.length > 0 && (
        <p className="text-[0.68rem] text-[#8a7550] mt-2 text-center">
          Tap any score to fix it by hand.
        </p>
      )}

      {/* Points legend */}
      <div className="panel mt-5 p-4">
        <p className="eyebrow text-[var(--red)] mb-3">How points are won</p>
        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
          <span className="flex items-center justify-between">
            <span>🥇 1st</span> <span className="display text-lg text-[var(--red)]">5</span>
          </span>
          <span className="flex items-center justify-between">
            <span>🥈 2nd</span> <span className="display text-lg text-[var(--red)]">3</span>
          </span>
          <span className="flex items-center justify-between">
            <span>🥉 3rd</span> <span className="display text-lg text-[var(--red)]">2</span>
          </span>
          <span className="flex items-center justify-between">
            <span>🏅 Played</span> <span className="display text-lg text-[var(--red)]">1</span>
          </span>
        </div>
      </div>
    </div>
  );
}
