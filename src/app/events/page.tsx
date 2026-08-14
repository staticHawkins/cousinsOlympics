import EventsList from "@/components/events/EventsList";
import AppShell from "@/components/ui/AppShell";

export default function EventsPage() {
  return (
    <AppShell eyebrow="The Line-Up" title="Six Events 🏅">
      <EventsList />
    </AppShell>
  );
}
