"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import ConfirmModal from "@/components/ui/ConfirmModal";

const TABS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/events", label: "Events", icon: "🏅" },
  { href: "/leaderboard", label: "Scoreboard", icon: "📊" },
  { href: "/bracket", label: "Cup Flip Bracket", icon: "🥤" },
  { href: "/final", label: "The Final", icon: "🏆" },
];

/**
 * Persistent left rail for tablet-landscape and desktop. Carries the brand,
 * navigation, a live top-5 ticker and the organizer reset — everything the
 * phone layout has to hide behind taps. Hidden below `lg`, where BottomNav
 * takes over.
 */
export default function SideNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { players, events, resetOlympics } = useOlympicsStore();
  const [showReset, setShowReset] = useState(false);

  const activePlayers = players.filter((p) => p.active);
  const standings = [...activePlayers].sort((a, b) => b.totalPoints - a.totalPoints).slice(0, 5);
  const doneCount = events.filter((e) => e.status === "complete").length;

  function handleReset() {
    resetOlympics();
    setShowReset(false);
    router.replace("/setup");
  }

  return (
    <>
      <aside
        className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-[17rem] xl:w-[19rem] flex-col border-r-4 border-[var(--gold)] scoreboard"
        aria-label="Main"
      >
        {/* Brand */}
        <Link href="/" className="block px-6 pt-8 pb-6 border-b border-[var(--line-ink)]">
          <p className="eyebrow text-[var(--gold)]">Backyard Summer Games</p>
          <p className="display text-4xl xl:text-5xl leading-[0.85] mt-1.5 text-[var(--paper)]">
            Cousins
            <br />
            <span className="text-[var(--red)]">Olympics</span>
          </p>
        </Link>

        {/* Nav */}
        <nav className="px-3 py-4 space-y-1">
          {TABS.map((tab) => {
            const isActive =
              tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex items-center gap-3 px-3 min-h-12 border-2 transition-colors"
                style={
                  isActive
                    ? {
                        backgroundColor: "var(--gold)",
                        color: "var(--ink)",
                        borderColor: "var(--ink)",
                        boxShadow: "3px 3px 0 var(--red)",
                      }
                    : { color: "#c7b58c", borderColor: "transparent" }
                }
              >
                <span className="text-xl leading-none">{tab.icon}</span>
                <span className="display text-lg leading-none">{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Live top 5 */}
        <div className="flex-1 overflow-y-auto px-5 py-4 border-t border-[var(--line-ink)]">
          <div className="flex items-baseline justify-between mb-3">
            <p className="eyebrow text-[var(--gold)]">On the Board</p>
            <p className="eyebrow text-[#8a7550] tnum">{doneCount}/6</p>
          </div>
          {standings.length === 0 ? (
            <p className="text-[#8a7550] text-xs">No scores yet.</p>
          ) : (
            <ol className="space-y-1.5">
              {standings.map((p, i) => (
                <li key={p.id} className="flex items-center gap-2.5">
                  <span
                    className="display text-lg w-5 text-center tnum leading-none"
                    style={{ color: i < 3 ? "var(--gold)" : "#7d6f5a" }}
                  >
                    {i + 1}
                  </span>
                  <span className="display text-lg leading-none flex-1 truncate text-[var(--paper)]">
                    {p.name}
                  </span>
                  <span className="display text-lg leading-none tnum text-[var(--red)]">
                    {p.totalPoints}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[var(--line-ink)] flex items-center justify-between gap-3">
          <span className="eyebrow text-[#b7a582] tnum">{activePlayers.length} competing</span>
          <button
            onClick={() => setShowReset(true)}
            className="eyebrow text-[var(--gold)] border border-[var(--gold)] px-2.5 py-1 leading-none hover:bg-[var(--gold)] hover:text-[var(--ink)] transition-colors"
          >
            ↺ Reset
          </button>
        </div>
      </aside>

      <ConfirmModal
        isOpen={showReset}
        title="Reset Everything?"
        message="This wipes all players, scores, and events and starts the games over from the very beginning. This can't be undone."
        confirmLabel="Reset Games"
        onConfirm={handleReset}
        onCancel={() => setShowReset(false)}
      />
    </>
  );
}
