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

export default function EventsList() {
  const router = useRouter();
  const { events, openEvent } = useOlympicsStore();

  const sortedEvents = [...events].sort((a, b) => a.order - b.order);
  const doneCount = sortedEvents.filter((e) => e.status === "complete").length;

  function handleEventClick(eventId: EventId, status: string) {
    if (status !== "complete") openEvent(eventId);
    router.push(`/events/${eventId}`);
  }

  return (
    <div className="px-4 py-4 space-y-3">
      <div className="flex items-center justify-between mb-1">
        <p className="eyebrow text-[#8a7550]">Play them in order</p>
        <span className="tape">{doneCount}/6 Done</span>
      </div>

      {sortedEvents.map((event, idx) => {
        const done = event.status === "complete";
        const active = event.status === "in_progress";
        return (
          <button
            key={event.id}
            onClick={() => handleEventClick(event.id, event.status)}
            className="panel w-full p-4 flex items-center gap-4 text-left active:translate-x-0.5 active:translate-y-0.5 transition-transform"
            style={done ? { opacity: 0.72 } : undefined}
          >
            {/* Order numeral */}
            <div
              className="display text-4xl leading-none w-10 text-center tnum flex-shrink-0"
              style={{ color: done ? "var(--green)" : active ? "var(--red)" : "#c3ad7f" }}
            >
              {done ? "✓" : idx + 1}
            </div>

            <div className="text-3xl flex-shrink-0">{event.icon}</div>

            <div className="flex-1 min-w-0">
              <div className="display text-2xl leading-none text-[var(--ink)]">{event.name}</div>
              <div className="mt-1.5">
                <StatusPill status={event.status} />
              </div>
            </div>

            <span
              className="display text-2xl flex-shrink-0"
              style={{ color: active ? "var(--red)" : "var(--ink)" }}
            >
              {done ? "↺" : "▸"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
