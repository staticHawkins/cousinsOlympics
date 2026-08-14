"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";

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
    <div className="min-h-dvh pb-8">
      {/* Scoreboard header */}
      <header className="scoreboard px-5 pt-9 pb-7 border-b-4 border-[var(--gold)] text-center">
        <p className="eyebrow text-[var(--gold)]">Roster Call</p>
        <h1 className="display text-6xl mt-1 text-[var(--paper)] leading-[0.85]">
          Who&apos;s
          <br />
          <span className="text-[var(--red)]">Playing?</span>
        </h1>
        <p className="text-[#b7a582] text-sm mt-3">Tap a name to bench or activate them.</p>
      </header>

      <div className="px-4 pt-5">
        {/* Count strip */}
        <div className="flex items-center justify-between mb-4">
          <span className="tape">
            {activePlayers.length} / {players.length} In
          </span>
          <button onClick={resetPlayers} className="eyebrow text-[#8a7550] underline underline-offset-2">
            Reset Roster
          </button>
        </div>

        {/* Player grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {players.map((player) => (
            <div key={player.id} className="relative">
              <button
                onClick={() => togglePlayer(player.id)}
                className="w-full min-h-20 flex flex-col items-center justify-center gap-1 border-2 transition-all"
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
                <span className="text-xl leading-none">{player.active ? "🏅" : "🪑"}</span>
                <span className="display text-xl leading-none">{player.name}</span>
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
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddPlayer()}
              placeholder="New name…"
              className="flex-1 border-2 border-[var(--ink)] bg-[#fffaf0] px-4 py-3 text-base focus:outline-none focus:border-[var(--red)]"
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
            className="w-full min-h-12 border-2 border-dashed border-[var(--ink)] text-[var(--ink)] font-bold mb-4 flex items-center justify-center gap-2 uppercase tracking-wide text-sm"
          >
            <span className="text-lg">➕</span> Add a Cousin
          </button>
        )}

        {/* Start */}
        <button
          onClick={handleStart}
          disabled={!canStart}
          className="btn-red w-full min-h-16 text-2xl rounded-none disabled:cursor-not-allowed"
        >
          {canStart ? `Start the Games ▸` : `Need 3+ Players · ${activePlayers.length}/3`}
        </button>
      </div>
    </div>
  );
}
