"use client";

import Link from "next/link";
import SideNav from "@/components/ui/SideNav";
import BottomNav from "@/components/ui/BottomNav";

interface AppShellProps {
  eyebrow?: string;
  title: React.ReactNode;
  /** Right-hand slot in the page header — organizer actions, counters, etc. */
  actions?: React.ReactNode;
  back?: { href: string; label: string };
  /** `wide` lets bracket-style content run the full window. */
  width?: "default" | "wide";
  children: React.ReactNode;
}

const MAX = {
  default: "max-w-[1500px]",
  wide: "max-w-none",
};

export default function AppShell({
  eyebrow,
  title,
  actions,
  back,
  width = "default",
  children,
}: AppShellProps) {
  const max = MAX[width];

  return (
    <div className="min-h-dvh flex flex-col lg:pl-[17rem] xl:pl-[19rem]">
      <SideNav />

      <header className="scoreboard border-b-4 border-[var(--gold)] px-4 md:px-8 py-5 md:py-7">
        <div className={`mx-auto w-full ${max} flex flex-wrap items-end justify-between gap-x-6 gap-y-3`}>
          <div className="min-w-0">
            {back && (
              <Link
                href={back.href}
                className="eyebrow text-[var(--gold)] flex items-center gap-1.5 mb-2 hover:underline underline-offset-4"
              >
                ← {back.label}
              </Link>
            )}
            {eyebrow && <p className="eyebrow text-[var(--gold)]">{eyebrow}</p>}
            <h1 className="display text-4xl md:text-5xl xl:text-6xl text-[var(--paper)] mt-1 leading-[0.9]">
              {title}
            </h1>
          </div>
          {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
        </div>
      </header>

      <main className={`flex-1 w-full mx-auto ${max} px-4 md:px-8 py-5 md:py-8 pb-28 lg:pb-10`}>
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
