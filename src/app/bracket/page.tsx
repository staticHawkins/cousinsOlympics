import BracketView from "@/components/bracket/BracketView";
import BottomNav from "@/components/ui/BottomNav";
import EventResultsModal from "@/components/events/EventResultsModal";

export default function BracketPage() {
  return (
    <div className="flex flex-col min-h-dvh pb-20">
      <div className="scoreboard px-5 py-6 border-b-4 border-[var(--gold)]">
        <p className="eyebrow text-[var(--gold)]">Single Elimination</p>
        <h1 className="display text-5xl text-[var(--paper)] mt-1">
          Cup Flip <span className="text-[var(--red)]">Battle</span> 🥤
        </h1>
      </div>
      <div className="flex-1 p-4">
        <BracketView />
      </div>
      <BottomNav />
      <EventResultsModal eventId="cup-flip-battle" />
    </div>
  );
}
