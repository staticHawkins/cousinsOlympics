import EventsList from "@/components/events/EventsList";
import BottomNav from "@/components/ui/BottomNav";

export default function EventsPage() {
  return (
    <div className="flex flex-col min-h-dvh pb-20">
      <div className="scoreboard px-5 py-6 border-b-4 border-[var(--gold)]">
        <p className="eyebrow text-[var(--gold)]">The Line-Up</p>
        <h1 className="display text-5xl text-[var(--paper)] mt-1">Six Events 🏅</h1>
      </div>
      <div className="flex-1 p-4">
        <EventsList />
      </div>
      <BottomNav />
    </div>
  );
}
