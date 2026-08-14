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

  function eventPoints(playerId: string, eventId: string) {
    const r = results.find((x) => x.playerId === playerId && x.eventId === eventId);
    if (!r || r.status === "pending") return null;
    return r.points;
  }

  if (leaderboard.length === 0) {
    return (
      <div className="panel text-center py-14 md:py-24">
        <div className="text-5xl md:text-6xl mb-3">🏅</div>
        <p className="display text-2xl md:text-4xl">No scores yet</p>
        <p className="text-sm text-[#8a7550] mt-1">Finish an event to put a number on the board.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0">
        <div className="flex items-baseline justify-between mb-4">
          <p className="eyebrow text-[#8a7550]">Standings</p>
          <p className="eyebrow text-[#8a7550] tnum">
            {completedEvents.length}/{events.length} events counted
          </p>
        </div>

        {/* ---------- Wide table (md+) ---------- */}
        <div
          className="hidden md:block scoreboard border-2 border-[var(--ink)] overflow-x-auto"
          style={{ boxShadow: "5px 5px 0 rgba(27,23,18,0.18)" }}
        >
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-2" style={{ borderColor: "var(--gold)" }}>
                <th className="eyebrow text-left text-[var(--gold)] px-4 py-3 w-16">#</th>
                <th className="eyebrow text-left text-[var(--gold)] px-2 py-3">Player</th>
                {events.map((ev) => (
                  <th
                    key={ev.id}
                    className="eyebrow text-center text-[#b7a582] px-1 py-3 w-14"
                    title={ev.name}
                  >
                    <span className="text-base leading-none block">{ev.icon}</span>
                  </th>
                ))}
                <th className="eyebrow text-center text-[#b7a582] px-2 py-3 w-16">Played</th>
                <th className="eyebrow text-center text-[#b7a582] px-2 py-3 w-24">🥇 🥈 🥉</th>
                <th className="eyebrow text-right text-[var(--gold)] px-4 py-3 w-24">Points</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((player, idx) => {
                const rank = idx + 1;
                const stats = getPlayerStats(player.id);
                const isEditing = editingId === player.id;
                const isLeader = rank === 1;

                return (
                  <tr
                    key={player.id}
                    className="border-b"
                    style={{
                      borderColor: "var(--line-ink)",
                      backgroundColor: isLeader ? "rgba(244,178,27,0.10)" : "transparent",
                    }}
                  >
                    <td className="px-4 py-3">
                      <span
                        className="display text-3xl leading-none tnum"
                        style={{ color: rank <= 3 ? "var(--gold)" : "#7d6f5a" }}
                      >
                        {rank}
                      </span>
                    </td>
                    <td className="px-2 py-3">
                      <span className="display text-2xl text-[var(--paper)] leading-none">
                        {player.name}
                      </span>
                      {MEDAL[rank] && <span className="ml-2">{MEDAL[rank]}</span>}
                      {isLeader && (
                        <span className="tape ml-3 -rotate-2 inline-block">Leader 👑</span>
                      )}
                    </td>
                    {events.map((ev) => {
                      const pts = eventPoints(player.id, ev.id);
                      return (
                        <td key={ev.id} className="px-1 py-3 text-center">
                          <span
                            className="display text-xl tnum"
                            style={{
                              color:
                                pts === null
                                  ? "#5f5545"
                                  : pts >= 5
                                  ? "var(--gold)"
                                  : pts >= 2
                                  ? "var(--paper)"
                                  : "#b7a582",
                            }}
                          >
                            {pts === null ? "·" : pts}
                          </span>
                        </td>
                      );
                    })}
                    <td className="px-2 py-3 text-center">
                      <span className="display text-xl tnum" style={{ color: "#b7a582" }}>
                        {stats.completed}
                      </span>
                    </td>
                    <td className="px-2 py-3 text-center">
                      <span className="tnum text-sm" style={{ color: "#b7a582" }}>
                        {stats.wins} · {stats.seconds} · {stats.thirds}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isEditing ? (
                        <div className="flex items-center gap-1 justify-end">
                          <input
                            type="number"
                            value={editPoints}
                            onChange={(e) => setEditPoints(Number(e.target.value))}
                            className="w-16 border-2 border-[var(--gold)] bg-[var(--ink-2)] text-[var(--paper)] px-1 py-1 text-center font-bold text-sm tnum"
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
                          className="display text-4xl leading-none tnum text-[var(--paper)] hover:text-[var(--gold)] transition-colors"
                          aria-label={`Edit ${player.name} points`}
                        >
                          {player.totalPoints}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* ---------- Stacked rows (phones) ---------- */}
        <div
          className="md:hidden scoreboard border-2 border-[var(--ink)]"
          style={{ boxShadow: "5px 5px 0 rgba(27,23,18,0.18)" }}
        >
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
                <div className="w-11 flex-shrink-0 text-center">
                  <span
                    className="display text-4xl leading-none tnum"
                    style={{ color: rank <= 3 ? "var(--gold)" : "#7d6f5a" }}
                  >
                    {rank}
                  </span>
                </div>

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
                  <span className="tape absolute -top-2.5 left-9 -rotate-3" style={{ zIndex: 2 }}>
                    Leader 👑
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-[0.68rem] text-[#8a7550] mt-2">Tap any score to fix it by hand.</p>
      </div>

      {/* ---------- Rail ---------- */}
      <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <div className="panel p-4 md:p-5">
          <p className="eyebrow text-[var(--red)] mb-3">How points are won</p>
          <div className="grid grid-cols-2 xl:grid-cols-1 gap-y-2 gap-x-4 text-sm">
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
            <span className="flex items-center justify-between col-span-2 xl:col-span-1">
              <span className="text-[#8a7550]">✕ DNF / skipped</span>{" "}
              <span className="display text-lg text-[#b6a074]">0</span>
            </span>
          </div>
        </div>

        <div className="panel p-4 md:p-5">
          <p className="eyebrow text-[var(--red)] mb-3">Event key</p>
          <ul className="space-y-1.5 text-sm">
            {events.map((ev) => (
              <li key={ev.id} className="flex items-center gap-2">
                <span className="text-base w-5">{ev.icon}</span>
                <span className="flex-1 truncate">{ev.name}</span>
                <span
                  className="eyebrow"
                  style={{
                    color: ev.status === "complete" ? "var(--green)" : "#b6a074",
                    fontSize: "0.55rem",
                  }}
                >
                  {ev.status === "complete" ? "Done" : ev.status === "in_progress" ? "On" : "—"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
