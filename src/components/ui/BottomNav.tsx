"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/events", label: "Events", icon: "🏅" },
  { href: "/leaderboard", label: "Board", icon: "📊" },
  { href: "/bracket", label: "Bracket", icon: "🥤" },
  { href: "/final", label: "Final", icon: "🏆" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex border-t-2 border-[var(--gold)]"
      style={{ backgroundColor: "var(--ink)" }}
    >
      {TABS.map((tab) => {
        const isActive =
          tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="flex-1 flex flex-col items-center justify-center min-h-16 gap-1 pt-1 transition-colors"
            style={
              isActive
                ? { backgroundColor: "var(--gold)", color: "var(--ink)" }
                : { color: "#c7b58c" }
            }
          >
            <span className="text-xl leading-none">{tab.icon}</span>
            <span
              className="eyebrow leading-none"
              style={{ letterSpacing: "0.12em", fontSize: "0.6rem" }}
            >
              {tab.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
