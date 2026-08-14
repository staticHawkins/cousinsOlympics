"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EVENTS_CONFIG } from "@/lib/types";

export default function PlayerSetup() {
  const router = useRouter();
  const { players, togglePlayer, addPlayer, removePlayer, resetPlayers, startOlympics } =
    useOlympicsStore();

  const [newName, setNewName] = useState("");
  const [showInput, setShowInput] = useState(false);

  const activePlayers = players.filter((p) => p.active);
  const canStart = activePlayers.length >= 3;

  function handleAddPlayer() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    addPlayer(trimmed);
    setNewName("");
    setShowInput(false);
  }

  function handleStart() {
    startOlympics();
    router.push("/events");
  }

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row">
      {/* ---------- Poster panel ---------- */}
      <header className="scoreboard px-5 md:px-10 pt-9 pb-7 lg:py-12 border-b-4 lg:border-b-0 lg:border-r-4 border-[var(--gold)] text-center lg:text-left lg:w-[26rem] xl:w-[32rem] lg:flex-shrink-0 lg:flex lg:flex-col lg:justify-center">
        <p className="eyebrow text-[var(--gold)]">Roster Call</p>
        <h1 className="display text-6xl xl:text-8xl mt-1 text-[var(--paper)] leading-[0.85]">
          Who&apos;s
          <br />
          <span className="text-[var(--red)]">Playing?</span>
        </h1>
        <p className="text-[#b7a582] text-sm md:text-base mt-3 lg:mt-5">
          Tap a name to bench or activate them. Up to 13, minimum 3.
        </p>

        {/* Line-up preview — desktop only */}
        <div className="hidden lg:block mt-10">
          <p className="eyebrow text-[var(--gold)] mb-3">Today&apos;s six events</p>
          <ol className="space-y-2">
            {EVENTS_CONFIG.map((ev, i) => (
              <li key={ev.id} className="flex items-center gap-3">
                <span className="display text-lg w-5 text-center tnum text-[#7d6f5a]">{i + 1}</span>
                <span className="text-xl">{ev.icon}</span>
                <span className="display text-xl text-[var(--paper)] leading-none">{ev.name}</span>
              </li>
            ))}
          </ol>
        </div>
      </header>

      {/* ---------- Roster ---------- */}
      <div className="flex-1 px-4 md:px-8 pt-5 md:pt-10 pb-8 lg:overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl">
          {/* Count strip */}
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <span className="tape">
              {activePlayers.length} / {players.length} In
            </span>
            <button
              onClick={resetPlayers}
              className="eyebrow text-[#8a7550] underline underline-offset-2 hover:text-[var(--red)]"
            >
              Reset Roster
            </button>
          </div>

          {/* Player grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 mb-6">
            {players.map((player) => (
              <div key={player.id} className="relative">
                <button
                  onClick={() => togglePlayer(player.id)}
                  className="w-full min-h-20 md:min-h-28 flex flex-col items-center justify-center gap-1 border-2 transition-all"
                  style={
                    player.active
                      ? {
                          backgroundColor: "var(--ink)",
                          color: "var(--paper)",
                          borderColor: "var(--ink)",
                          boxShadow: "3px 3px 0 var(--gold)",
                        }
                      : {
                          backgroundColor: "#fffaf0",
                          color: "#b6a074",
                          borderColor: "var(--line)",
                        }
                  }
                >
                  <span className="text-xl md:text-3xl leading-none">
                    {player.active ? "🏅" : "🪑"}
                  </span>
                  <span className="display text-xl md:text-3xl leading-none">{player.name}</span>
                </button>
                <button
                  onClick={() => removePlayer(player.id)}
                  className="absolute -top-2 -right-2 w-7 h-7 rounded-full text-white text-xs flex items-center justify-center font-bold leading-none border-2 border-[var(--ink)]"
                  style={{ backgroundColor: "var(--red)" }}
                  aria-label={`Remove ${player.name}`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Add custom player */}
          {showInput ? (
            <div className="flex gap-2 mb-4 max-w-xl">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddPlayer()}
                placeholder="New name…"
                className="flex-1 min-w-0 border-2 border-[var(--ink)] bg-[#fffaf0] px-4 py-3 text-base focus:outline-none focus:border-[var(--red)]"
                autoFocus
              />
              <button onClick={handleAddPlayer} className="btn-ink px-5 rounded-none">
                Add
              </button>
              <button
                onClick={() => {
                  setShowInput(false);
                  setNewName("");
                }}
                className="btn-outline px-4 rounded-none"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowInput(true)}
              className="w-full max-w-xl min-h-12 border-2 border-dashed border-[var(--ink)] text-[var(--ink)] font-bold mb-6 flex items-center justify-center gap-2 uppercase tracking-wide text-sm hover:bg-[var(--paper-2)]"
            >
              <span className="text-lg">➕</span> Add a Cousin
            </button>
          )}

          {/* Start */}
          <button
            onClick={handleStart}
            disabled={!canStart}
            className="btn-red w-full md:max-w-xl min-h-16 md:min-h-20 text-2xl md:text-3xl rounded-none disabled:cursor-not-allowed"
          >
            {canStart ? `Start the Games ▸` : `Need 3+ Players · ${activePlayers.length}/3`}
          </button>
        </div>
      </div>
    </div>
  );
}
