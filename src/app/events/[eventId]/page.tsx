"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import CookieFace from "@/components/events/CookieFace";
import CottonBallScoop from "@/components/events/CottonBallScoop";
import CupStack from "@/components/events/CupStack";
import SpatulaRelay from "@/components/events/SpatulaRelay";
import BracketView from "@/components/bracket/BracketView";
import TargetLaunch from "@/components/events/TargetLaunch";
import BottomNav from "@/components/ui/BottomNav";
import EventResultsModal from "@/components/events/EventResultsModal";

const EVENT_COMPONENTS: Record<string, React.ComponentType> = {
  "cookie-face": CookieFace,
  "cotton-ball-scoop": CottonBallScoop,
  "cup-stack": CupStack,
  "spatula-relay": SpatulaRelay,
  "cup-flip-battle": BracketView,
  "target-launch": TargetLaunch,
};

const EVENT_NAMES: Record<string, string> = {
  "cookie-face": "🍪 Cookie Face",
  "cotton-ball-scoop": "🫧 Cotton Ball Scoop",
  "cup-stack": "🏗️ Cup Stack",
  "spatula-relay": "🍳 Spatula Relay",
  "cup-flip-battle": "🥤 Cup Flip Battle",
  "target-launch": "🎯 Target Launch",
};

export default function EventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const router = useRouter();
  const Component = EVENT_COMPONENTS[eventId];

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

  return (
    <div className="flex flex-col min-h-dvh pb-20">
      <div className="scoreboard py-5 px-4 flex items-center gap-3 border-b-4 border-[var(--gold)]">
        <button
          onClick={() => router.push("/events")}
          className="text-[var(--paper)] text-2xl leading-none px-1"
          aria-label="Back to events"
        >
          ←
        </button>
        <h1 className="display text-3xl text-[var(--paper)]">{EVENT_NAMES[eventId] ?? eventId}</h1>
      </div>
      <div className="flex-1 p-4">
        <Component />
      </div>
      <BottomNav />
      <EventResultsModal eventId={eventId} />
    </div>
  );
}
