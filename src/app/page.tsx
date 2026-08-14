"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EVENTS_CONFIG } from "@/lib/types";
import AppShell from "@/components/ui/AppShell";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Link from "next/link";

const MEDAL: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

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
    <AppShell
      eyebrow="Backyard Summer Games"
      title={
        <>
          {/* The rail carries the wordmark on wide screens — don't say it twice. */}
          <span className="lg:hidden">
            Cousins <span className="text-[var(--red)]">Olympics</span>
          </span>
          <span className="hidden lg:inline">
            Game <span className="text-[var(--red)]">Day</span>
          </span>
        </>
      }
      actions={
        <>
          <span className="tape">{activePlayers.length} Competing</span>
          <span className="tape" style={{ backgroundColor: "var(--paper)" }}>
            {doneCount}/6 Events Done
          </span>
          <button
            onClick={() => setShowReset(true)}
            className="lg:hidden eyebrow text-[var(--gold)] border border-[var(--gold)] px-2.5 py-1 leading-none"
          >
            ↺ Reset
          </button>
        </>
      }
    >
      <div className="grid gap-5 md:gap-6 lg:grid-cols-3">
        {/* ---------------- Main column ---------------- */}
        <div className="lg:col-span-2 space-y-5 md:space-y-6">
          {/* Now on the field */}
          {nextEvent && phase === "events" && (
            <section className="panel p-5 md:p-7 md:flex md:items-center md:gap-8">
              <div className="md:flex-1">
                <p className="eyebrow text-[var(--red)]">Now on the field</p>
                <div className="flex items-center gap-4 mt-2 mb-5 md:mb-0">
                  <span className="text-5xl md:text-7xl">{nextEvent.icon}</span>
                  <h2 className="display text-4xl md:text-6xl text-[var(--ink)]">{nextEvent.name}</h2>
                </div>
              </div>
              <Link
                href={`/events/${nextEvent.id}`}
                className="btn-red block w-full md:w-auto text-center py-4 md:py-6 md:px-10 text-xl md:text-2xl rounded-none flex-shrink-0"
              >
                Start Event ▸
              </Link>
            </section>
          )}

          {/* Championship */}
          {(phase === "championship" || (allComplete && phase === "events")) && (
            <section
              className="panel p-5 md:p-7 md:flex md:items-center md:gap-8"
              style={{ borderColor: "var(--gold-deep)" }}
            >
              <div className="md:flex-1">
                <p className="eyebrow text-[var(--gold-deep)]">
                  The whole thing comes down to this
                </p>
                <h2 className="display text-4xl md:text-6xl mt-2 mb-5 md:mb-0">
                  🏆 Championship Final
                </h2>
              </div>
              <Link
                href="/final"
                className="btn-ink block w-full md:w-auto text-center py-4 md:py-6 md:px-10 text-xl md:text-2xl rounded-none flex-shrink-0"
              >
                Go to the Final ▸
              </Link>
            </section>
          )}

          {/* Event roster */}
          <section className="panel p-4 md:p-6">
            <div className="flex items-baseline justify-between mb-3 md:mb-5">
              <p className="eyebrow text-[#8a7550]">The Line-Up</p>
              <Link
                href="/events"
                className="eyebrow text-[#8a7550] underline underline-offset-2 hover:text-[var(--red)]"
              >
                All Events →
              </Link>
            </div>

            <ol className="md:grid md:grid-cols-2 md:gap-3 space-y-1 md:space-y-0">
              {EVENTS_CONFIG.map((cfg, i) => {
                const ev = events.find((e) => e.id === cfg.id);
                const status = ev?.status ?? "pending";
                const done = status === "complete";
                const active = status === "in_progress";
                return (
                  <li key={cfg.id}>
                    <Link
                      href={`/events/${cfg.id}`}
                      className="flex items-center gap-3 py-2 md:p-4 border-b border-dashed last:border-b-0 md:border-2 md:border-solid md:h-full md:bg-[var(--paper)] md:hover:-translate-y-0.5 md:transition-transform"
                      style={{
                        borderColor: active ? "var(--red)" : "var(--line)",
                      }}
                    >
                      <span
                        className="display text-lg md:text-2xl w-6 text-center tnum"
                        style={{
                          color: done ? "var(--green)" : active ? "var(--red)" : "#c3ad7f",
                        }}
                      >
                        {done ? "✓" : String(i + 1)}
                      </span>
                      <span className="text-xl md:text-3xl">{cfg.icon}</span>
                      <span
                        className="display text-xl md:text-2xl flex-1 leading-none"
                        style={{
                          color: done ? "var(--green)" : active ? "var(--ink)" : "#b6a074",
                        }}
                      >
                        {cfg.name}
                      </span>
                      {active && <span className="tape">Up Now</span>}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* ---------------- Side column ---------------- */}
        <div className="space-y-5 md:space-y-6">
          {/* Leader ticket */}
          {leader && (
            <section className="panel p-4 md:p-5 flex items-center gap-4">
              <div
                className="display text-5xl leading-none px-3 py-2 border-2 border-[var(--ink)]"
                style={{ backgroundColor: "var(--gold)", color: "var(--ink)" }}
              >
                1
              </div>
              <div className="flex-1 min-w-0">
                <p className="eyebrow text-[#8a7550]">Current Leader 🥇</p>
                <p className="display text-3xl leading-none mt-0.5 truncate">{leader.name}</p>
              </div>
              <div className="text-right">
                <p className="display text-5xl leading-none tnum text-[var(--red)]">
                  {leader.totalPoints}
                </p>
                <p className="eyebrow text-[#8a7550]">pts</p>
              </div>
            </section>
          )}

          {/* Standings snapshot */}
          {leaderboard.length > 0 && (
            <section className="panel p-4 md:p-5">
              <div className="flex items-baseline justify-between mb-3">
                <p className="eyebrow text-[#8a7550]">Standings</p>
                <Link
                  href="/leaderboard"
                  className="eyebrow text-[#8a7550] underline underline-offset-2 hover:text-[var(--red)]"
                >
                  Full board →
                </Link>
              </div>
              <ol>
                {leaderboard.slice(0, 8).map((p, i) => (
                  <li
                    key={p.id}
                    className="flex items-center gap-3 py-2 border-b border-dashed last:border-b-0"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <span
                      className="display text-xl w-5 text-center tnum leading-none"
                      style={{ color: i < 3 ? "var(--gold-deep)" : "#c3ad7f" }}
                    >
                      {i + 1}
                    </span>
                    <span className="display text-xl flex-1 leading-none truncate">
                      {p.name} {MEDAL[i + 1] ?? ""}
                    </span>
                    <span className="display text-xl tnum leading-none text-[var(--red)]">
                      {p.totalPoints}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-3">
            <Link href="/leaderboard" className="btn-ink text-center py-4 rounded-none">
              📊 Scoreboard
            </Link>
            <Link href="/bracket" className="btn-outline text-center py-4 rounded-none">
              🥤 Bracket
            </Link>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showReset}
        title="Reset Everything?"
        message="This wipes all players, scores, and events and starts the games over from the very beginning. This can't be undone."
        confirmLabel="Reset Games"
        onConfirm={handleReset}
        onCancel={() => setShowReset(false)}
      />
    </AppShell>
  );
}
