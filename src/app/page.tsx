"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EVENTS_CONFIG } from "@/lib/types";
import BottomNav from "@/components/ui/BottomNav";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Link from "next/link";

export default function HomePage() {
  const router = useRouter();
  const { phase, players, events, resetOlympics } = useOlympicsStore();
  const [showReset, setShowReset] = useState(false);

  function handleReset() {
    resetOlympics();
    setShowReset(false);
    router.replace("/setup");
  }

  useEffect(() => {
    if (phase === "setup") {
      router.replace("/setup");
    }
  }, [phase, router]);

  const activePlayers = players.filter((p) => p.active);
  const leaderboard = [...activePlayers].sort((a, b) => b.totalPoints - a.totalPoints);
  const leader = leaderboard[0];
  const nextEvent = events.find((e) => e.status !== "complete");
  const allComplete = events.every((e) => e.status === "complete");
  const doneCount = events.filter((e) => e.status === "complete").length;

  if (phase === "setup") return null;

  return (
    <div className="flex flex-col min-h-dvh pb-24">
      {/* ---------- Scoreboard hero ---------- */}
      <header className="scoreboard relative px-5 pt-8 pb-7 border-b-4 border-[var(--gold)]">
        <button
          onClick={() => setShowReset(true)}
          className="absolute top-4 right-4 eyebrow text-[var(--gold)] border border-[var(--gold)] px-2.5 py-1 leading-none active:translate-y-px"
        >
          ↺ Reset
        </button>
        <p className="eyebrow text-[var(--gold)]">Backyard Summer Games</p>
        <h1 className="display text-[15vw] leading-[0.82] mt-1 text-[var(--paper)] sm:text-6xl">
          Cousins
          <br />
          <span className="text-[var(--red)]">Olympics</span>
        </h1>
        <div className="mt-4 flex items-center gap-2">
          <span className="tape">{activePlayers.length} Competing</span>
          <span className="tape" style={{ backgroundColor: "var(--paper)" }}>
            {doneCount}/6 Events Done
          </span>
        </div>
      </header>

      <main className="flex-1 px-4 pt-5 space-y-4">
        {/* Next up */}
        {nextEvent && phase === "events" && (
          <section className="panel p-5">
            <p className="eyebrow text-[var(--red)]">Now on the field</p>
            <div className="flex items-center gap-3 mt-1 mb-4">
              <span className="text-5xl">{nextEvent.icon}</span>
              <h2 className="display text-4xl text-[var(--ink)]">{nextEvent.name}</h2>
            </div>
            <Link
              href={`/events/${nextEvent.id}`}
              className="btn-red block w-full text-center py-4 text-xl rounded-none"
            >
              Start Event ▸
            </Link>
          </section>
        )}

        {/* Championship */}
        {(phase === "championship" || (allComplete && phase === "events")) && (
          <section className="panel p-5" style={{ borderColor: "var(--gold-deep)" }}>
            <p className="eyebrow text-[var(--gold-deep)]">The whole thing comes down to this</p>
            <h2 className="display text-4xl mt-1 mb-4">🏆 Championship Final</h2>
            <Link href="/final" className="btn-ink block w-full text-center py-4 text-xl rounded-none">
              Go to the Final ▸
            </Link>
          </section>
        )}

        {/* Leader ticket */}
        {leader && (
          <section className="panel p-4 flex items-center gap-4">
            <div
              className="display text-5xl leading-none px-3 py-2 border-2 border-[var(--ink)]"
              style={{ backgroundColor: "var(--gold)", color: "var(--ink)" }}
            >
              1
            </div>
            <div className="flex-1">
              <p className="eyebrow text-[#8a7550]">Current Leader 🥇</p>
              <p className="display text-3xl leading-none mt-0.5">{leader.name}</p>
            </div>
            <div className="text-right">
              <p className="display text-5xl leading-none tnum text-[var(--red)]">
                {leader.totalPoints}
              </p>
              <p className="eyebrow text-[#8a7550]">pts</p>
            </div>
          </section>
        )}

        {/* Event roster */}
        <section className="panel p-4">
          <p className="eyebrow text-[#8a7550] mb-3">The Line-Up</p>
          <ol className="space-y-1">
            {EVENTS_CONFIG.map((cfg, i) => {
              const ev = events.find((e) => e.id === cfg.id);
              const status = ev?.status ?? "pending";
              const done = status === "complete";
              const active = status === "in_progress";
              return (
                <li
                  key={cfg.id}
                  className="flex items-center gap-3 py-2 border-b border-dashed last:border-b-0"
                  style={{ borderColor: "var(--line)" }}
                >
                  <span
                    className="display text-lg w-6 text-center tnum"
                    style={{ color: done ? "var(--green)" : active ? "var(--red)" : "#c3ad7f" }}
                  >
                    {done ? "✓" : String(i + 1)}
                  </span>
                  <span className="text-xl">{cfg.icon}</span>
                  <span
                    className="display text-xl flex-1"
                    style={{
                      color: done ? "var(--green)" : active ? "var(--ink)" : "#b6a074",
                    }}
                  >
                    {cfg.name}
                  </span>
                  {active && <span className="tape">Up Now</span>}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Quick links */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/leaderboard" className="btn-ink text-center py-4 rounded-none">
            📊 Scoreboard
          </Link>
          <Link href="/events" className="btn-outline text-center py-4 rounded-none">
            🏅 All Events
          </Link>
        </div>
      </main>

      <BottomNav />

      <ConfirmModal
        isOpen={showReset}
        title="Reset Everything?"
        message="This wipes all players, scores, and events and starts the games over from the very beginning. This can't be undone."
        confirmLabel="Reset Games"
        onConfirm={handleReset}
        onCancel={() => setShowReset(false)}
      />
    </div>
  );
}
