"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function ChampionScreen() {
  const router = useRouter();
  const { players, championId, results, getLeaderboard, resetOlympics } = useOlympicsStore();
  const [showConfirm, setShowConfirm] = useState(false);

  const champion = players.find((p) => p.id === championId);
  const leaderboard = getLeaderboard();
  const second = leaderboard[1];
  const third = leaderboard[2];

  const championWins = championId
    ? results.filter((r) => r.playerId === championId && r.placement === 1).length
    : 0;

  function handleReset() {
    resetOlympics();
    router.push("/");
  }

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row" style={{ backgroundColor: "var(--ink)" }}>
      {/* ---------- Victory poster ---------- */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-12 lg:py-16 text-center overflow-hidden">
        {/* radiating gold rules */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            background:
              "repeating-conic-gradient(from 0deg at 50% 42%, var(--gold) 0deg 3deg, transparent 3deg 12deg)",
          }}
        />
        <div className="relative">
          <div className="text-6xl lg:text-7xl mb-2 animate-bounce">🏆</div>
          <p className="eyebrow text-[var(--gold)]">Cousins Olympics</p>
          <p className="display text-2xl lg:text-3xl text-[var(--paper)] mt-1">
            Champion of the Backyard
          </p>

          {/* The name — the hero */}
          <h1 className="display text-[19vw] lg:text-[7.5rem] xl:text-[9rem] leading-[0.82] text-[var(--gold)] my-5 drop-shadow-[3px_3px_0_var(--red-deep)]">
            {champion?.name ?? "???"}
          </h1>

          <div className="flex flex-wrap gap-2 justify-center">
            <span className="tape text-base" style={{ padding: "0.3rem 1rem" }}>
              👑 {champion?.totalPoints ?? 0} points
            </span>
            <span
              className="tape text-base"
              style={{ padding: "0.3rem 1rem", backgroundColor: "var(--paper)" }}
            >
              🥇 {championWins} event {championWins === 1 ? "win" : "wins"}
            </span>
          </div>
        </div>

        {/* Podium */}
        <div className="relative flex items-end gap-2.5 lg:gap-4 justify-center mt-10 lg:mt-14">
          {[
            { p: second, medal: "🥈", h: "h-16 lg:h-24", w: "w-20 lg:w-28", bg: "#b9b2a0" },
            { p: champion, medal: "🥇", h: "h-24 lg:h-36", w: "w-24 lg:w-36", bg: "var(--gold)" },
            { p: third, medal: "🥉", h: "h-12 lg:h-16", w: "w-20 lg:w-28", bg: "#c98a4b" },
          ].map((slot, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="text-2xl lg:text-4xl mb-1">{slot.medal}</div>
              <div
                className={`${slot.w} ${slot.h} flex items-center justify-center border-2 border-[var(--ink)]`}
                style={{ backgroundColor: slot.bg }}
              >
                <div className="text-center px-1">
                  <div className="display text-sm lg:text-2xl leading-none text-[var(--ink)] truncate">
                    {slot.p?.name ?? "—"}
                  </div>
                  <div className="text-[0.6rem] lg:text-sm font-bold tnum text-[var(--ink)] opacity-70">
                    {slot.p?.totalPoints ?? 0}pt
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Final standings ---------- */}
      <div className="bg-[var(--paper)] border-t-4 lg:border-t-0 lg:border-l-4 border-[var(--gold)] px-4 md:px-8 pt-6 lg:pt-12 pb-24 lg:pb-12 lg:w-[26rem] xl:w-[32rem] lg:flex-shrink-0 lg:overflow-y-auto">
        <p className="eyebrow text-[#8a7550] text-center lg:text-left mb-4">Final Standings</p>

        <div className="space-y-1.5 mb-6">
          {leaderboard.map((player, idx) => {
            const rank = idx + 1;
            const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "";
            const isChamp = player.id === championId;
            const wins = results.filter(
              (r) => r.playerId === player.id && r.placement === 1
            ).length;
            return (
              <div
                key={player.id}
                className="flex items-center gap-3 px-3 py-2.5 border-2"
                style={{
                  borderColor: isChamp ? "var(--gold-deep)" : "var(--line)",
                  backgroundColor: isChamp ? "rgba(244,178,27,0.16)" : "#fffaf0",
                }}
              >
                <span
                  className="display text-2xl w-8 text-center tnum"
                  style={{ color: rank <= 3 ? "var(--red)" : "#b6a074" }}
                >
                  {rank}
                </span>
                <span className="display text-xl flex-1 truncate">
                  {player.name} {medal} {isChamp && "👑"}
                </span>
                {wins > 0 && (
                  <span className="eyebrow text-[#8a7550] tnum">🥇{wins}</span>
                )}
                <span className="display text-2xl tnum text-[var(--ink)]">{player.totalPoints}</span>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => setShowConfirm(true)}
          className="btn-outline w-full min-h-12 rounded-none"
          style={{ borderColor: "var(--red)", color: "var(--red)" }}
        >
          ↺ New Games
        </button>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        title="Start over?"
        message="This clears every score, result, and bracket. There's no undo."
        onConfirm={handleReset}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
