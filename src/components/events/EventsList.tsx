"use client";

import { useRouter } from "next/navigation";
import { useOlympicsStore } from "@/store/useOlympicsStore";
import { EventId } from "@/lib/types";

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { cls: string; label: string }> = {
    complete: { cls: "pill-complete", label: "Done" },
    in_progress: { cls: "pill-active", label: "On Now" },
    pending: { cls: "pill-pending", label: "Up Next" },
  };
  const { cls, label } = map[status] ?? map.pending;
  return (
    <span className={`${cls} eyebrow px-2 py-0.5`} style={{ fontSize: "0.58rem", letterSpacing: "0.12em" }}>
      {label}
    </span>
  );
}

const BLURBS: Record<string, string> = {
  "cookie-face": "Heats of 3–4 · cookie from forehead to mouth",
  "cotton-ball-scoop": "Pairs · most cotton balls in 60 seconds",
  "cup-stack": "Build it, break it — fastest time wins",
  "spatula-relay": "Balance, lap the marker, fastest clean run",
  "cup-flip-battle": "Head-to-head single-elimination bracket",
  "target-launch": "Five launches · 1, 2 or 3 point cups",
};

export default function EventsList() {
  const router = useRouter();
  const { events, openEvent, results } = useOlympicsStore();

  const sortedEvents = [...events].sort((a, b) => a.order - b.order);
  const doneCount = sortedEvents.filter((e) => e.status === "complete").length;

  function handleEventClick(eventId: EventId, status: string) {
    if (status !== "complete") openEvent(eventId);
    router.push(`/events/${eventId}`);
  }

  function scoredCount(eventId: string) {
    return results.filter((r) => r.eventId === eventId && r.status !== "pending").length;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="eyebrow text-[#8a7550]">Play them in order</p>
        <span className="tape">{doneCount}/6 Done</span>
      </div>

      <div className="grid gap-3 md:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sortedEvents.map((event, idx) => {
          const done = event.status === "complete";
          const active = event.status === "in_progress";
          const scored = scoredCount(event.id);
          return (
            <button
              key={event.id}
              onClick={() => handleEventClick(event.id, event.status)}
              className="panel w-full p-4 md:p-6 flex md:flex-col md:items-start items-center gap-4 md:gap-3 text-left active:translate-x-0.5 active:translate-y-0.5 md:hover:-translate-y-0.5 transition-transform h-full"
              style={done ? { opacity: 0.72 } : undefined}
            >
              <div className="flex items-center gap-4 md:gap-3 md:w-full">
                {/* Order numeral */}
                <div
                  className="display text-4xl md:text-5xl leading-none w-10 text-center tnum flex-shrink-0"
                  style={{ color: done ? "var(--green)" : active ? "var(--red)" : "#c3ad7f" }}
                >
                  {done ? "✓" : idx + 1}
                </div>

                <div className="text-3xl md:text-5xl flex-shrink-0">{event.icon}</div>

                <div className="flex-1 min-w-0 md:hidden">
                  <div className="display text-2xl leading-none text-[var(--ink)]">{event.name}</div>
                  <div className="mt-1.5">
                    <StatusPill status={event.status} />
                  </div>
                </div>

                <span
                  className="display text-2xl flex-shrink-0 md:ml-auto"
                  style={{ color: active ? "var(--red)" : "var(--ink)" }}
                >
                  {done ? "↺" : "▸"}
                </span>
              </div>

              {/* Desktop body */}
              <div className="hidden md:block w-full">
                <div className="display text-3xl leading-none text-[var(--ink)]">{event.name}</div>
                <p className="text-sm text-[#8a7550] mt-2 leading-snug">{BLURBS[event.id]}</p>
                <div className="mt-3 flex items-center gap-2">
                  <StatusPill status={event.status} />
                  {scored > 0 && (
                    <span className="eyebrow text-[#8a7550] tnum">{scored} scored</span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
