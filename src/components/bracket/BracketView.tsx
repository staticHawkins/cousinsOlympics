"use client";

import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";

export default function BracketView() {
  const router = useRouter();
  const { bracketMatches, players, initBracket, shuffleBracket, events } = useOlympicsStore();

  const event = events.find((e) => e.id === "cup-flip-battle");
  const isComplete = event?.status === "complete";

  function getPlayer(id?: string) {
    if (!id) return null;
    return players.find((p) => p.id === id);
  }

  const rounds = bracketMatches.reduce<Record<number, typeof bracketMatches>>((acc, match) => {
    (acc[match.round] ||= []).push(match);
    return acc;
  }, {});

  const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);
  const maxRound = roundNumbers[roundNumbers.length - 1];

  const roundLabels: Record<number, string> = {
    1: "Round 1",
    2: "Quarterfinals",
    3: "Semifinals",
    4: "Final",
  };
  function labelFor(n: number) {
    if (n === maxRound) return "Final";
    if (n === maxRound - 1) return "Semifinals";
    if (n === maxRound - 2) return "Quarterfinals";
    return roundLabels[n] ?? `Round ${n}`;
  }

  if (bracketMatches.length === 0) {
    return (
      <div className="panel p-8 md:p-14 text-center max-w-2xl mx-auto">
        <div className="text-6xl md:text-7xl mb-4">🥤</div>
        <h2 className="display text-3xl md:text-5xl mb-2">Set the Bracket</h2>
        <p className="text-[#8a7550] text-sm md:text-base mb-8 max-w-md mx-auto">
          Draw the single-elimination ladder from every active player. Byes fall out automatically.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={initBracket}
            className="btn-red min-h-14 px-10 text-lg rounded-none"
          >
            🎯 Draw the Bracket
          </button>
          <button onClick={shuffleBracket} className="btn-outline min-h-14 px-10 rounded-none">
            🔀 Shuffle Seeds
          </button>
        </div>
      </div>
    );
  }

  const doneCount = bracketMatches.filter((m) => m.completed).length;
  const finalMatch = bracketMatches.find((m) => m.round === maxRound);
  const champion = getPlayer(finalMatch?.winnerId);

  function MatchCard({ match }: { match: (typeof bracketMatches)[number] }) {
    const playerA = getPlayer(match.playerAId);
    const playerB = getPlayer(match.playerBId);
    const isBye = !match.playerAId || !match.playerBId;
    const live = !match.completed && !isBye;

    function side(name: string | undefined, isWinner: boolean) {
      return (
        <div
          className="flex-1 min-w-0 display text-lg text-center py-2 px-1 truncate border-2"
          style={
            isWinner
              ? { backgroundColor: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)" }
              : match.completed
              ? { color: "#b6a074", borderColor: "var(--line)" }
              : { color: "var(--ink)", borderColor: "var(--ink)" }
          }
        >
          {name ?? (isBye ? "BYE" : "TBD")}
          {isWinner && " 🏆"}
        </div>
      );
    }

    return (
      <button
        onClick={() => live && router.push(`/bracket/${match.id}`)}
        disabled={!live}
        className="panel w-full p-3 text-left transition-transform disabled:active:translate-x-0 enabled:hover:-translate-y-0.5"
        style={{
          opacity: isBye ? 0.55 : 1,
          boxShadow: live ? "4px 4px 0 var(--red)" : "3px 3px 0 rgba(27,23,18,0.12)",
        }}
      >
        <div className="flex items-center gap-2">
          {side(playerA?.name, match.completed && match.winnerId === match.playerAId)}
          <span className="eyebrow text-[#8a7550]" style={{ fontSize: "0.6rem" }}>
            vs
          </span>
          {side(playerB?.name, match.completed && match.winnerId === match.playerBId)}
          <span
            className="display text-xl w-5 text-center flex-shrink-0"
            style={{ color: live ? "var(--red)" : "var(--green)" }}
          >
            {match.completed ? "✓" : isBye ? "—" : "▸"}
          </span>
        </div>

        {live && match.history.length > 0 && (
          <div className="mt-2 flex gap-0.5">
            {[-3, -2, -1, 0, 1, 2, 3].map((pos) => (
              <div
                key={pos}
                className="flex-1 h-2"
                style={{
                  backgroundColor:
                    match.position === pos
                      ? "var(--red)"
                      : pos === 0
                      ? "var(--line)"
                      : "var(--paper-2)",
                }}
              />
            ))}
          </div>
        )}
      </button>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className="tape">
            {doneCount}/{bracketMatches.length} Flipped
          </span>
          <span className="eyebrow text-[#8a7550] hidden md:inline">
            First to push the cup 4 spaces takes the match
          </span>
        </div>
        {!isComplete && (
          <button
            onClick={shuffleBracket}
            className="eyebrow text-[#8a7550] underline underline-offset-2 hover:text-[var(--red)]"
          >
            🔀 Reshuffle
          </button>
        )}
      </div>

      {isComplete && (
        <div className="scoreboard border-2 border-[var(--gold)] p-5 md:p-8 mb-6 text-center">
          <div className="text-4xl md:text-5xl mb-1">🏆</div>
          <p className="eyebrow text-[var(--gold)]">Cup Flip Champion</p>
          <p className="display text-4xl md:text-6xl text-[var(--paper)] mt-1">
            {champion?.name ?? "—"}
          </p>
        </div>
      )}

      {/* Ladder — columns per round on wide screens, stacked on phones */}
      <div className="lg:overflow-x-auto lg:pb-4">
        {/* Rounds share the width when they fit and scroll once they can't. */}
        <div className="space-y-6 lg:space-y-0 lg:flex lg:gap-4 xl:gap-6 lg:items-stretch">
          {roundNumbers.map((roundNum) => (
            <div
              key={roundNum}
              className="lg:flex-1 lg:min-w-[15rem] lg:max-w-[24rem] lg:flex lg:flex-col"
            >
              <div className="flex items-center gap-3 mb-3">
                <h3 className="eyebrow text-[var(--red)] whitespace-nowrap">
                  {labelFor(roundNum)}
                </h3>
                <div
                  className="flex-1 border-b-2 border-dotted"
                  style={{ borderColor: "var(--line)" }}
                />
                <span className="eyebrow text-[#b6a074] tnum">
                  {rounds[roundNum].filter((m) => m.completed).length}/{rounds[roundNum].length}
                </span>
              </div>

              {/* Later rounds sit centred against the taller earlier column */}
              <div className="space-y-2.5 lg:flex-1 lg:flex lg:flex-col lg:justify-around lg:space-y-0 lg:gap-3">
                {rounds[roundNum].map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
