"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Player,
  EventResult,
  Heat,
  OlympicsEvent,
  FinalProgress,
  OlympicsPhase,
  DEFAULT_PLAYERS,
  EVENTS_CONFIG,
  EventId,
  FINAL_TASKS,
  placementPoints,
  EventSummary,
} from "@/lib/types";
import { generateHeats, generatePairs, BracketMatch, generateBracket, propagateWinner } from "@/lib/heatGen";

interface OlympicsStore {
  // State
  phase: OlympicsPhase;
  players: Player[];
  events: OlympicsEvent[];
  results: EventResult[];
  heats: Heat[];
  bracketMatches: BracketMatch[];
  finalProgress: FinalProgress[];
  championId?: string;
  currentEventId?: EventId;
  lastEventSummary?: EventSummary;

  // Setup actions
  togglePlayer: (id: string) => void;
  addPlayer: (name: string) => void;
  removePlayer: (id: string) => void;
  resetPlayers: () => void;
  startOlympics: () => void;

  // Event navigation
  setCurrentEvent: (id: EventId) => void;
  openEvent: (id: EventId) => void;
  finalizeEvent: (id: EventId) => void;
  reopenEvent: (id: EventId) => void;

  // Heat management
  generateEventHeats: (eventId: EventId, heatSize?: number) => void;
  setHeatWinner: (heatId: string, winnerId: string) => void;

  // Result management
  setResult: (eventId: EventId, playerId: string, result: number) => void;
  setResultStatus: (eventId: EventId, playerId: string, status: EventResult["status"]) => void;
  skipPlayer: (eventId: EventId, playerId: string) => void;
  markDNF: (eventId: EventId, playerId: string) => void;
  calcEventPlacements: (eventId: EventId, lowerIsBetter?: boolean) => void;
  setCookieFaceFinalPlacements: (
    eventId: EventId,
    firstId: string,
    secondId: string,
    thirdId: string
  ) => void;

  // Cup Flip Battle
  initBracket: () => void;
  shuffleBracket: () => void;
  recordFlipWin: (matchId: string, winnerId: string) => void;
  undoFlip: (matchId: string) => void;

  // Championship Final
  initFinal: () => void;
  completeTask: (playerId: string, taskId: string) => void;
  declareChampion: (playerId: string) => void;

  // Utility
  getActivePlayers: () => Player[];
  getEventResults: (eventId: EventId) => EventResult[];
  getEventHeats: (eventId: EventId) => Heat[];
  getLeaderboard: () => Player[];
  getTop3: () => Player[];
  resetOlympics: () => void;
  recalcAllPoints: () => void;
  dismissEventSummary: () => void;
}

const initialState = {
  phase: "setup" as OlympicsPhase,
  players: DEFAULT_PLAYERS.map((p) => ({ ...p, totalPoints: 0 })),
  events: EVENTS_CONFIG.map((e) => ({ ...e })),
  results: [] as EventResult[],
  heats: [] as Heat[],
  bracketMatches: [] as BracketMatch[],
  finalProgress: [] as FinalProgress[],
  championId: undefined,
  currentEventId: undefined,
  lastEventSummary: undefined,
};

export const useOlympicsStore = create<OlympicsStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // ——— Setup ———
      togglePlayer: (id) =>
        set((s) => ({
          players: s.players.map((p) =>
            p.id === id ? { ...p, active: !p.active } : p
          ),
        })),

      addPlayer: (name) => {
        const id = `custom-${Date.now()}`;
        set((s) => ({
          players: [
            ...s.players,
            { id, name, active: true, totalPoints: 0 },
          ],
        }));
      },

      removePlayer: (id) =>
        set((s) => ({
          players: s.players.filter((p) => p.id !== id),
        })),

      resetPlayers: () =>
        set({
          players: DEFAULT_PLAYERS.map((p) => ({ ...p, totalPoints: 0 })),
        }),

      startOlympics: () => set({ phase: "events", currentEventId: "cookie-face" }),

      // ——— Event navigation ———
      setCurrentEvent: (id) => set({ currentEventId: id }),

      openEvent: (id) =>
        set((s) => ({
          currentEventId: id,
          events: s.events.map((e) =>
            e.id === id && e.status === "pending"
              ? { ...e, status: "in_progress" }
              : e
          ),
        })),

      finalizeEvent: (id) => {
        const prevPlayers = get().players;
        // Auto-calc placements for simple ranked events
        if (id !== "cookie-face" && id !== "cup-flip-battle") {
          const lowerIsBetter = id === "cup-stack" || id === "spatula-relay";
          get().calcEventPlacements(id, lowerIsBetter);
        }
        set((state) => ({
          events: state.events.map((e) =>
            e.id === id ? { ...e, status: "complete" } : e
          ),
        }));
        get().recalcAllPoints();
        set({ lastEventSummary: buildEventSummary(id, prevPlayers, get()) });
      },

      reopenEvent: (id) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === id ? { ...e, status: "in_progress" } : e
          ),
        })),

      // ——— Heats ———
      generateEventHeats: (eventId, heatSize) => {
        const s = get();
        const activePlayers = s.players.filter((p) => p.active);
        const playerIds = activePlayers.map((p) => p.id);

        let heatArrays: string[][];
        if (eventId === "cookie-face") {
          heatArrays = generateHeats(playerIds, 4);
        } else {
          heatArrays = generatePairs(playerIds);
        }

        // Remove old heats for this event
        const oldHeats = s.heats.filter((h) => h.eventId !== eventId);
        const newHeats: Heat[] = heatArrays.map((ids, i) => ({
          id: `${eventId}-heat-${i + 1}`,
          eventId,
          playerIds: ids,
          winnerId: undefined,
          completed: false,
        }));

        // Initialize pending results for players
        const existingResults = s.results.filter((r) => r.eventId !== eventId);
        const newResults: EventResult[] = activePlayers.map((p) => ({
          eventId,
          playerId: p.id,
          points: 0,
          status: "pending",
        }));

        set({
          heats: [...oldHeats, ...newHeats],
          results: [...existingResults, ...newResults],
        });
      },

      setHeatWinner: (heatId, winnerId) =>
        set((s) => ({
          heats: s.heats.map((h) =>
            h.id === heatId ? { ...h, winnerId, completed: true } : h
          ),
        })),

      // ——— Results ———
      setResult: (eventId, playerId, result) =>
        set((s) => {
          const existing = s.results.find(
            (r) => r.eventId === eventId && r.playerId === playerId
          );
          if (existing) {
            return {
              results: s.results.map((r) =>
                r.eventId === eventId && r.playerId === playerId
                  ? { ...r, result, status: "complete" as const }
                  : r
              ),
            };
          }
          return {
            results: [
              ...s.results,
              { eventId, playerId, result, points: 0, status: "complete" as const },
            ],
          };
        }),

      setResultStatus: (eventId, playerId, status) =>
        set((s) => ({
          results: s.results.map((r) =>
            r.eventId === eventId && r.playerId === playerId
              ? { ...r, status }
              : r
          ),
        })),

      skipPlayer: (eventId, playerId) =>
        set((s) => ({
          results: s.results.map((r) =>
            r.eventId === eventId && r.playerId === playerId
              ? { ...r, status: "skipped" as const, points: 0 }
              : r
          ),
        })),

      markDNF: (eventId, playerId) =>
        set((s) => ({
          results: s.results.map((r) =>
            r.eventId === eventId && r.playerId === playerId
              ? { ...r, status: "dnf" as const, points: 0 }
              : r
          ),
        })),

      calcEventPlacements: (eventId, lowerIsBetter = false) => {
        const s = get();
        const eventResults = s.results.filter(
          (r) => r.eventId === eventId && r.status === "complete" && r.result !== undefined
        );

        const sorted = [...eventResults].sort((a, b) => {
          const av = a.result ?? 0;
          const bv = b.result ?? 0;
          return lowerIsBetter ? av - bv : bv - av;
        });

        const updatedResults = s.results.map((r) => {
          if (r.eventId !== eventId) return r;
          if (r.status === "skipped" || r.status === "dnf") return { ...r, points: 0 };
          if (r.status !== "complete" || r.result === undefined) return r;

          const rank = sorted.findIndex(
            (sr) => sr.playerId === r.playerId
          ) + 1;
          return {
            ...r,
            placement: rank,
            points: placementPoints(rank),
          };
        });

        // Players who completed but no raw result still get 1 pt
        set({ results: updatedResults });
      },

      setCookieFaceFinalPlacements: (eventId, firstId, secondId, thirdId) => {
        const s = get();
        const finalistIds = [firstId, secondId, thirdId];
        const updatedResults = s.results.map((r) => {
          if (r.eventId !== eventId) return r;
          if (r.status === "skipped" || r.status === "dnf") return { ...r, points: 0 };

          if (r.playerId === firstId) {
            return { ...r, placement: 1, points: 5, status: "complete" as const };
          }
          if (r.playerId === secondId) {
            return { ...r, placement: 2, points: 3, status: "complete" as const };
          }
          if (r.playerId === thirdId) {
            return { ...r, placement: 3, points: 2, status: "complete" as const };
          }
          // Everyone else who completed (heat participation = 1 pt)
          if (r.status === "complete" || (r.status === "pending" && !finalistIds.includes(r.playerId))) {
            return { ...r, placement: 4, points: 1, status: "complete" as const };
          }
          return r;
        });
        set({ results: updatedResults });
        get().recalcAllPoints();
      },

      // ——— Cup Flip Battle ———
      initBracket: () => {
        const s = get();
        const activePlayers = s.players.filter((p) => p.active);
        const matches = generateBracket(activePlayers.map((p) => p.id));

        // Init results for all players
        const existingResults = s.results.filter((r) => r.eventId !== "cup-flip-battle");
        const newResults: EventResult[] = activePlayers.map((p) => ({
          eventId: "cup-flip-battle",
          playerId: p.id,
          points: 0,
          status: "pending",
        }));

        set({
          bracketMatches: matches,
          results: [...existingResults, ...newResults],
          events: s.events.map((e) =>
            e.id === "cup-flip-battle" ? { ...e, status: "in_progress" } : e
          ),
        });
      },

      shuffleBracket: () => {
        const s = get();
        const activePlayers = s.players.filter((p) => p.active);
        const matches = generateBracket(activePlayers.map((p) => p.id));
        set({ bracketMatches: matches });
      },

      recordFlipWin: (matchId, winnerId) => {
        const s = get();
        const prevPlayers = s.players;
        const match = s.bracketMatches.find((m) => m.id === matchId);
        if (!match || match.completed) return;

        const newPosition = match.position + (winnerId === match.playerAId ? -1 : 1);
        const matchWon = newPosition <= -4 || newPosition >= 4;
        const actualWinner = newPosition <= -4 ? match.playerAId : newPosition >= 4 ? match.playerBId : undefined;

        let updatedMatches = s.bracketMatches.map((m) =>
          m.id === matchId
            ? {
                ...m,
                position: newPosition,
                history: [...m.history, { winnerId, newPosition }],
                winnerId: matchWon ? actualWinner : undefined,
                completed: matchWon,
              }
            : m
        );

        if (matchWon && actualWinner) {
          const completed = updatedMatches.find((m) => m.id === matchId)!;
          updatedMatches = propagateWinner(updatedMatches, completed);
        }

        // Calc bracket scores when tournament ends
        const finalMatch = updatedMatches.find(
          (m) => m.round === Math.max(...updatedMatches.map((mm) => mm.round))
        );

        let updatedResults = s.results;
        if (matchWon && finalMatch?.completed && finalMatch.winnerId) {
          updatedResults = calcBracketPlacements(updatedMatches, s.results);
        }

        const tournamentDone = matchWon && !!finalMatch?.completed && !!finalMatch.winnerId;
        set({
          bracketMatches: updatedMatches,
          results: updatedResults,
          events: tournamentDone
            ? s.events.map((e) =>
                e.id === "cup-flip-battle" ? { ...e, status: "complete" } : e
              )
            : s.events,
        });
        if (tournamentDone) {
          get().recalcAllPoints();
          set({
            lastEventSummary: buildEventSummary("cup-flip-battle", prevPlayers, get()),
          });
        }
      },

      undoFlip: (matchId) => {
        const s = get();
        const match = s.bracketMatches.find((m) => m.id === matchId);
        if (!match || match.history.length === 0) return;

        const newHistory = match.history.slice(0, -1);
        const newPosition = newHistory.length > 0 ? newHistory[newHistory.length - 1].newPosition : 0;

        set({
          bracketMatches: s.bracketMatches.map((m) =>
            m.id === matchId
              ? { ...m, history: newHistory, position: newPosition, winnerId: undefined, completed: false }
              : m
          ),
        });
      },

      // ——— Championship Final ———
      initFinal: () => {
        const top3 = get().getTop3();
        const fp: FinalProgress[] = top3.map((p) => ({
          playerId: p.id,
          tasks: Object.fromEntries(FINAL_TASKS.map((t) => [t.id, { completed: false }])),
        }));
        set({ finalProgress: fp, phase: "championship" });
      },

      completeTask: (playerId, taskId) =>
        set((s) => ({
          finalProgress: s.finalProgress.map((fp) =>
            fp.playerId === playerId
              ? {
                  ...fp,
                  tasks: {
                    ...fp.tasks,
                    [taskId]: { completed: true, timestamp: Date.now() },
                  },
                }
              : fp
          ),
        })),

      declareChampion: (playerId) =>
        set({ championId: playerId, phase: "complete" }),

      // ——— Utilities ———
      getActivePlayers: () => get().players.filter((p) => p.active),

      getEventResults: (eventId) =>
        get().results.filter((r) => r.eventId === eventId),

      getEventHeats: (eventId) =>
        get().heats.filter((h) => h.eventId === eventId),

      getLeaderboard: () => {
        const s = get();
        return [...s.players]
          .filter((p) => p.active)
          .sort((a, b) => b.totalPoints - a.totalPoints);
      },

      getTop3: () => get().getLeaderboard().slice(0, 3),

      recalcAllPoints: () => {
        const s = get();
        const updatedPlayers = s.players.map((p) => {
          const pts = s.results
            .filter((r) => r.playerId === p.id)
            .reduce((sum, r) => sum + (r.points || 0), 0);
          return { ...p, totalPoints: pts };
        });
        set({ players: updatedPlayers });
      },

      dismissEventSummary: () => set({ lastEventSummary: undefined }),

      resetOlympics: () =>
        set({
          ...initialState,
          players: DEFAULT_PLAYERS.map((p) => ({ ...p, totalPoints: 0 })),
          events: EVENTS_CONFIG.map((e) => ({ ...e })),
        }),
    }),
    {
      name: "cousins-olympics-store",
      // Defer rehydration so server + first client render both use initial
      // state (avoids hydration mismatch). StoreGate triggers rehydrate().
      skipHydration: true,
    }
  )
);

// Build a rank map (playerId -> 1-based rank) for active players by total points.
// Deterministic tie-break by id so old/new rankings stay comparable.
function rankMap(players: Player[]): Record<string, number> {
  const ordered = players
    .filter((p) => p.active)
    .sort((a, b) => b.totalPoints - a.totalPoints || a.id.localeCompare(b.id));
  const map: Record<string, number> = {};
  ordered.forEach((p, i) => {
    map[p.id] = i + 1;
  });
  return map;
}

// Snapshot who won the event and how the standings shifted, for the results screen.
function buildEventSummary(
  eventId: string,
  prevPlayers: Player[],
  state: OlympicsStore
): EventSummary {
  const oldRanks = rankMap(prevPlayers);
  const newRanks = rankMap(state.players);
  const activePlayers = state.players.filter((p) => p.active);

  const eventPointsFor = (playerId: string) =>
    state.results
      .filter((r) => r.eventId === eventId && r.playerId === playerId)
      .reduce((sum, r) => sum + (r.points || 0), 0);

  // Winner = 1st-place finisher for this event, else top event scorer.
  let winnerId = state.results.find(
    (r) => r.eventId === eventId && r.placement === 1
  )?.playerId;
  if (!winnerId) {
    let best = -1;
    activePlayers.forEach((p) => {
      const ep = eventPointsFor(p.id);
      if (ep > best) {
        best = ep;
        winnerId = ep > 0 ? p.id : winnerId;
      }
    });
  }

  const standings = activePlayers
    .map((p) => {
      const oldRank = oldRanks[p.id] ?? newRanks[p.id];
      const newRank = newRanks[p.id];
      return {
        playerId: p.id,
        totalPoints: p.totalPoints,
        eventPoints: eventPointsFor(p.id),
        oldRank,
        newRank,
        delta: oldRank - newRank,
      };
    })
    .sort((a, b) => a.newRank - b.newRank);

  return { ts: Date.now(), eventId, winnerId, standings };
}

// Helper to calculate bracket placements
function calcBracketPlacements(
  matches: BracketMatch[],
  results: EventResult[]
): EventResult[] {
  const maxRound = Math.max(...matches.map((m) => m.round));
  const finalMatch = matches.find((m) => m.round === maxRound && m.completed);
  const semiMatches = matches.filter((m) => m.round === maxRound - 1 && m.completed);

  const champion = finalMatch?.winnerId;
  const runnerUp = finalMatch
    ? finalMatch.playerAId === champion
      ? finalMatch.playerBId
      : finalMatch.playerAId
    : undefined;
  const semis = semiMatches.flatMap((m) =>
    [m.playerAId, m.playerBId].filter((id) => id && id !== m.winnerId)
  );

  return results.map((r) => {
    if (r.eventId !== "cup-flip-battle") return r;
    if (r.playerId === champion) return { ...r, placement: 1, points: 5, status: "complete" as const };
    if (r.playerId === runnerUp) return { ...r, placement: 2, points: 3, status: "complete" as const };
    if (semis.includes(r.playerId)) return { ...r, placement: 3, points: 2, status: "complete" as const };
    // Participated = 1 pt
    const participated = matches.some(
      (m) => (m.playerAId === r.playerId || m.playerBId === r.playerId)
    );
    if (participated) return { ...r, placement: 99, points: 1, status: "complete" as const };
    return r;
  });
}
