export type Player = {
  id: string;
  name: string;
  active: boolean;
  totalPoints: number;
};

export type EventStanding = {
  playerId: string;
  totalPoints: number;
  eventPoints: number;
  oldRank: number;
  newRank: number;
  delta: number; // oldRank - newRank; positive = moved up
};

export type EventSummary = {
  ts: number;
  eventId: string;
  winnerId?: string;
  standings: EventStanding[]; // sorted by newRank
};

export type EventStatus = "pending" | "in_progress" | "complete";
export type ResultStatus = "pending" | "complete" | "dnf" | "skipped";

export type EventResult = {
  eventId: string;
  playerId: string;
  result?: number; // raw score or time
  placement?: number; // 1st, 2nd, 3rd, etc.
  points: number;
  status: ResultStatus;
};

export type Heat = {
  id: string;
  eventId: string;
  playerIds: string[];
  winnerId?: string;
  completed: boolean;
};

export type CupFlipMatch = {
  id: string;
  round: number;
  playerAId?: string;
  playerBId?: string;
  position: number; // -4=A wins, 0=center, +4=B wins
  winnerId?: string;
  history: Array<{
    winnerId: string;
    newPosition: number;
  }>;
  completed: boolean;
};

export type EventId =
  | "cookie-face"
  | "cotton-ball-scoop"
  | "cup-stack"
  | "spatula-relay"
  | "cup-flip-battle"
  | "target-launch";

export type OlympicsEvent = {
  id: EventId;
  name: string;
  icon: string;
  status: EventStatus;
  order: number;
};

export type FinalTask = {
  id: string;
  name: string;
  icon: string;
};

export type FinalProgress = {
  playerId: string;
  tasks: Record<string, { completed: boolean; timestamp?: number }>;
};

export type OlympicsPhase =
  | "setup"
  | "events"
  | "championship"
  | "complete";

export const FINAL_TASKS: FinalTask[] = [
  { id: "cup-flip", name: "Cup Flip", icon: "🥤" },
  { id: "cotton-ball", name: "Cotton Ball Task", icon: "🫧" },
  { id: "cookie-face", name: "Cookie Face", icon: "🍪" },
  { id: "cup-stack", name: "Cup Stack", icon: "🏗️" },
  { id: "final-cup-flip", name: "Final Cup Flip", icon: "🏆" },
];

export const DEFAULT_PLAYERS: Omit<Player, "totalPoints">[] = [
  { id: "p1", name: "Saron", active: true },
  { id: "p2", name: "Adam", active: true },
  { id: "p3", name: "Fanuel", active: true },
  { id: "p4", name: "Alexus", active: true },
  { id: "p5", name: "Brook", active: true },
  { id: "p6", name: "Salem", active: true },
  { id: "p7", name: "Biruke", active: true },
  { id: "p8", name: "Kidus", active: true },
  { id: "p9", name: "Paul", active: true },
  { id: "p10", name: "Joey", active: true },
  { id: "p11", name: "Herma", active: true },
  { id: "p12", name: "Bethel", active: true },
  { id: "p13", name: "Yodit", active: true },
];

export const EVENTS_CONFIG: OlympicsEvent[] = [
  { id: "cookie-face", name: "Cookie Face", icon: "🍪", status: "pending", order: 1 },
  { id: "cotton-ball-scoop", name: "Cotton Ball Scoop", icon: "🫧", status: "pending", order: 2 },
  { id: "cup-stack", name: "Cup Stack", icon: "🏗️", status: "pending", order: 3 },
  { id: "spatula-relay", name: "Spatula Relay", icon: "🍳", status: "pending", order: 4 },
  { id: "cup-flip-battle", name: "Cup Flip Battle", icon: "🥤", status: "pending", order: 5 },
  { id: "target-launch", name: "Target Launch", icon: "🎯", status: "pending", order: 6 },
];

export function placementPoints(placement: number): number {
  if (placement === 1) return 5;
  if (placement === 2) return 3;
  if (placement === 3) return 2;
  return 1;
}
