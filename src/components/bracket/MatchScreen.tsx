"use client";

import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";

interface MatchScreenProps {
  matchId: string;
}

const POSITIONS = [-3, -2, -1, 0, 1, 2, 3];

export default function MatchScreen({ matchId }: MatchScreenProps) {
  const router = useRouter();
  const { bracketMatches, players, recordFlipWin, undoFlip } = useOlympicsStore();

  const match = bracketMatches.find((m) => m.id === matchId);

  if (!match) {
    return (
      <div className="flex items-center justify-center min-h-dvh">
        <p className="text-[#8a7550]">Match not found.</p>
      </div>
    );
  }

  const playerA = players.find((p) => p.id === match.playerAId);
  const playerB = players.find((p) => p.id === match.playerBId);
  const winner = match.winnerId ? players.find((p) => p.id === match.winnerId) : null;
  const pos = match.position;

  function handleWin(playerId: string) {
    if (!match || match.completed) return;
    recordFlipWin(matchId, playerId);
  }

  // ---------- Win celebration ----------
  if (match.completed && winner) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center px-6 text-center" style={{ backgroundColor: "var(--ink)" }}>
        <div className="text-7xl mb-4">🥤</div>
        <p className="eyebrow text-[var(--gold)]">Flip Battle Won</p>
        <h1 className="display text-7xl text-[var(--gold)] my-3 drop-shadow-[3px_3px_0_var(--red-deep)]">
          {winner.name}
        </h1>
        <p className="text-[#b7a582] text-sm mb-8">Advances to the next round.</p>

        <div className="w-full max-w-xs mb-8">
          <p className="eyebrow text-[#b7a582] mb-2">{match.history.length} flips this match</p>
          <div className="flex gap-1 justify-center flex-wrap">
            {match.history.map((h, i) => (
              <span
                key={i}
                className="display text-xs px-2 py-1 border border-[var(--ink)]"
                style={
                  h.winnerId === match.playerAId
                    ? { backgroundColor: "var(--blue)", color: "#fff" }
                    : { backgroundColor: "var(--red)", color: "#fff" }
                }
              >
                {h.winnerId === match.playerAId ? playerA?.name?.[0] : playerB?.name?.[0]}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={() => router.push("/bracket")}
          className="btn-ink w-full max-w-xs min-h-14 text-lg rounded-none"
          style={{ backgroundColor: "var(--gold)", color: "var(--ink)", boxShadow: "4px 4px 0 var(--red-deep)" }}
        >
          ← Back to Bracket
        </button>
      </div>
    );
  }

  // ---------- Live match ----------
  return (
    <div className="min-h-dvh flex flex-col">
      <div className="scoreboard px-4 py-4 border-b-4 border-[var(--gold)]">
        <button onClick={() => router.push("/bracket")} className="text-[var(--gold)] eyebrow mb-2 flex items-center gap-1">
          ← Bracket
        </button>
        <h1 className="display text-3xl text-[var(--paper)]">
          {playerA?.name} <span className="text-[var(--red)]">vs</span> {playerB?.name}
        </h1>
        <p className="eyebrow text-[#b7a582] mt-1">Flip {match.history.length}</p>
      </div>

      {/* Position tracker */}
      <div className="panel mx-4 mt-4 p-4 rounded-none">
        <div className="flex items-center gap-1">
          <div className="text-right w-14 display text-sm leading-tight" style={{ color: "var(--blue)" }}>
            {playerA?.name}
          </div>
          <div className="flex-1 flex gap-1 px-1">
            {POSITIONS.map((slotPos) => {
              const isCenter = slotPos === 0;
              const isCurrent = pos === slotPos;
              const style: React.CSSProperties = isCurrent
                ? pos < 0
                  ? { backgroundColor: "var(--blue)", color: "#fff", transform: "scale(1.12)" }
                  : pos > 0
                  ? { backgroundColor: "var(--red)", color: "#fff", transform: "scale(1.12)" }
                  : { backgroundColor: "var(--ink)", color: "#fff", transform: "scale(1.12)" }
                : isCenter
                ? { backgroundColor: "var(--paper-3)", color: "#6f5f3d" }
                : slotPos < 0
                ? { backgroundColor: "rgba(18,80,107,0.15)", color: "var(--blue)" }
                : { backgroundColor: "rgba(226,51,32,0.13)", color: "var(--red)" };
              return (
                <div
                  key={slotPos}
                  className="flex-1 h-11 flex items-center justify-center display text-base border-2 border-[var(--ink)] transition-transform tnum"
                  style={style}
                >
                  {isCenter ? "•" : Math.abs(slotPos)}
                </div>
              );
            })}
          </div>
          <div className="w-14 display text-sm leading-tight" style={{ color: "var(--red)" }}>
            {playerB?.name}
          </div>
        </div>

        <div className="mt-3 text-center eyebrow text-[#8a7550]">
          {pos === 0
            ? "Center — anyone's game"
            : pos < 0
            ? `${playerA?.name} leading · ${Math.abs(pos)} of 4`
            : `${playerB?.name} leading · ${Math.abs(pos)} of 4`}
        </div>
      </div>

      {/* Win buttons */}
      <div className="flex-1 flex flex-col gap-3 p-4 justify-center">
        <p className="text-center eyebrow text-[#8a7550]">Who landed the flip?</p>

        <button
          onClick={() => handleWin(match.playerAId!)}
          className="btn-ink w-full min-h-24 text-2xl rounded-none flex flex-col items-center gap-1"
          style={{ backgroundColor: "var(--blue)", boxShadow: "5px 5px 0 var(--ink)" }}
        >
          <span className="text-3xl">🫲</span>
          {playerA?.name}
        </button>

        <div className="text-center eyebrow text-[#8a7550]">vs</div>

        <button
          onClick={() => handleWin(match.playerBId!)}
          className="btn-red w-full min-h-24 text-2xl rounded-none flex flex-col items-center gap-1"
          style={{ boxShadow: "5px 5px 0 var(--ink)" }}
        >
          <span className="text-3xl">🫱</span>
          {playerB?.name}
        </button>

        {match.history.length > 0 && (
          <button onClick={() => undoFlip(matchId)} className="btn-outline w-full min-h-12 rounded-none mt-1">
            ↩ Undo Last Flip
          </button>
        )}
      </div>
    </div>
  );
}
