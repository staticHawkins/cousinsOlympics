"use client";

import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";

interface MatchScreenProps {
  matchId: string;
}

export default function MatchScreen({ matchId }: MatchScreenProps) {
  const router = useRouter();
  const { bracketMatches, players, setMatchWinner, clearMatchWinner } = useOlympicsStore();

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

  function handleWin(playerId: string) {
    if (!match || match.completed) return;
    setMatchWinner(matchId, playerId);
  }

  // ---------- Win celebration ----------
  if (match.completed && winner) {
    return (
      <div
        className="min-h-dvh flex flex-col items-center justify-center px-6 py-12 text-center"
        style={{ backgroundColor: "var(--ink)" }}
      >
        <div className="text-7xl md:text-8xl mb-4">🥤</div>
        <p className="eyebrow text-[var(--gold)]">Flip Battle Won</p>
        <h1 className="display text-7xl md:text-[8rem] text-[var(--gold)] my-3 drop-shadow-[3px_3px_0_var(--red-deep)]">
          {winner.name}
        </h1>
        <p className="text-[#b7a582] text-sm md:text-base mb-8">Advances to the next round.</p>

        <button
          onClick={() => router.push("/bracket")}
          className="btn-ink w-full max-w-xs min-h-14 text-lg rounded-none"
          style={{
            backgroundColor: "var(--gold)",
            color: "var(--ink)",
            boxShadow: "4px 4px 0 var(--red-deep)",
          }}
        >
          ← Back to Bracket
        </button>

        {/* Picked the wrong name? Undo, and anything decided after this
            match comes back off too. */}
        <button
          onClick={() => clearMatchWinner(matchId)}
          className="eyebrow text-[#b7a582] underline underline-offset-4 mt-6"
        >
          ↩ Change the winner
        </button>
      </div>
    );
  }

  // ---------- Live match ----------
  return (
    <div className="min-h-dvh flex flex-col">
      <div className="scoreboard px-4 md:px-8 py-4 md:py-6 border-b-4 border-[var(--gold)]">
        <div className="mx-auto w-full max-w-5xl">
          <button
            onClick={() => router.push("/bracket")}
            className="text-[var(--gold)] eyebrow mb-2 flex items-center gap-1 hover:underline underline-offset-4"
          >
            ← Bracket
          </button>
          <h1 className="display text-3xl md:text-5xl text-[var(--paper)]">
            {playerA?.name} <span className="text-[var(--red)]">vs</span> {playerB?.name}
          </h1>
        </div>
      </div>

      <div className="flex-1 w-full mx-auto max-w-5xl px-4 md:px-8 py-4 md:py-8 flex flex-col">
        {/* Win buttons */}
        <div className="flex-1 flex flex-col justify-center py-5 md:py-8">
          <p className="text-center eyebrow text-[#8a7550] mb-3 md:mb-5">
            Who won the match?
          </p>

          <div className="flex flex-col md:flex-row md:items-stretch gap-3 md:gap-6">
            <button
              onClick={() => handleWin(match.playerAId!)}
              className="btn-ink flex-1 min-h-24 md:min-h-56 text-2xl md:text-4xl rounded-none flex flex-col items-center justify-center gap-1 md:gap-3"
              style={{ backgroundColor: "var(--blue)", boxShadow: "5px 5px 0 var(--ink)" }}
            >
              <span className="text-3xl md:text-6xl">🥤</span>
              {playerA?.name}
            </button>

            <div className="text-center eyebrow text-[#8a7550] md:self-center md:px-2">vs</div>

            <button
              onClick={() => handleWin(match.playerBId!)}
              className="btn-red flex-1 min-h-24 md:min-h-56 text-2xl md:text-4xl rounded-none flex flex-col items-center justify-center gap-1 md:gap-3"
              style={{ boxShadow: "5px 5px 0 var(--ink)" }}
            >
              <span className="text-3xl md:text-6xl">🥤</span>
              {playerB?.name}
            </button>
          </div>

          <p className="text-center eyebrow text-[#8a7550] mt-4 md:mt-8">
            One tap decides it — they advance
          </p>
        </div>
      </div>
    </div>
  );
}
