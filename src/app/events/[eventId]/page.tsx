"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import CookieFace from "@/components/events/CookieFace";
import CottonBallScoop from "@/components/events/CottonBallScoop";
import CupStack from "@/components/events/CupStack";
import SpatulaRelay from "@/components/events/SpatulaRelay";
import BracketView from "@/components/bracket/BracketView";
import TargetLaunch from "@/components/events/TargetLaunch";
import AppShell from "@/components/ui/AppShell";
import EventResultsModal from "@/components/events/EventResultsModal";
import { EVENTS_CONFIG } from "@/lib/types";

const EVENT_COMPONENTS: Record<string, React.ComponentType> = {
  "cookie-face": CookieFace,
  "cotton-ball-scoop": CottonBallScoop,
  "cup-stack": CupStack,
  "spatula-relay": SpatulaRelay,
  "cup-flip-battle": BracketView,
  "target-launch": TargetLaunch,
};

export default function EventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const router = useRouter();
  const Component = EVENT_COMPONENTS[eventId];
  const config = EVENTS_CONFIG.find((e) => e.id === eventId);

  if (!Component) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 font-bold">Unknown event: {eventId}</p>
        <button onClick={() => router.push("/events")} className="mt-4 text-[#1a2744] font-semibold underline">
          Back to Events
        </button>
      </div>
    );
  }

  const order = config ? `Event ${config.order} of 6` : "Event";

  return (
    <AppShell
      back={{ href: "/events", label: "All Events" }}
      eyebrow={order}
      title={
        <>
          {config?.icon} {config?.name ?? eventId}
        </>
      }
      width={eventId === "cup-flip-battle" ? "wide" : "default"}
    >
      <Component />
      <EventResultsModal eventId={eventId} />
    </AppShell>
  );
}
