import BracketView from "@/components/bracket/BracketView";
import AppShell from "@/components/ui/AppShell";
import EventResultsModal from "@/components/events/EventResultsModal";

export default function BracketPage() {
  return (
    <AppShell
      eyebrow="Single Elimination"
      title={
        <>
          Cup Flip <span className="text-[var(--red)]">Battle</span> 🥤
        </>
      }
      width="wide"
    >
      <BracketView />
      <EventResultsModal eventId="cup-flip-battle" />
    </AppShell>
  );
}
