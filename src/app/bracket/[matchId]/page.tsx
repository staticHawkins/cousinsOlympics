"use client";

import { use } from "react";
import MatchScreen from "@/components/bracket/MatchScreen";
import BottomNav from "@/components/ui/BottomNav";
import EventResultsModal from "@/components/events/EventResultsModal";

export default function MatchPage({ params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = use(params);

  return (
    <div className="flex flex-col min-h-dvh pb-20">
      <MatchScreen matchId={matchId} />
      <BottomNav />
      <EventResultsModal eventId="cup-flip-battle" />
    </div>
  );
}
