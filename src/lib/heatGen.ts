/**
 * Divide players into balanced heats of target size.
 * For cookie-face: heats of 3-4.
 * For pair events: heats of 2 (odd player goes solo).
 */
export function generateHeats(
  playerIds: string[],
  targetSize: number
): string[][] {
  const n = playerIds.length;
  if (n === 0) return [];

  // Shuffle players
  const shuffled = [...playerIds].sort(() => Math.random() - 0.5);

  if (targetSize === 1) return shuffled.map((id) => [id]);

  const heats: string[][] = [];
  let i = 0;

  while (i < n) {
    const remaining = n - i;

    // Try to make a full heat, but avoid leaving a heat of 1
    let size = targetSize;
    if (remaining <= targetSize) {
      // Last heat — take all remaining
      heats.push(shuffled.slice(i));
      break;
    }
    // Check if taking targetSize would leave exactly 1 player
    if (remaining - targetSize === 1 && targetSize > 1) {
      size = targetSize - 1;
    }
    heats.push(shuffled.slice(i, i + size));
    i += size;
  }

  return heats;
}

export function generatePairs(playerIds: string[]): string[][] {
  return generateHeats(playerIds, 2);
}

/**
 * Generate a single-elimination bracket.
 * Returns matches in round order. Byes are represented as null playerBId.
 * Round 1 always has power-of-2 size, with byes filling to that size.
 */
export type BracketMatch = {
  id: string;
  round: number;
  slot: number;
  playerAId?: string;
  playerBId?: string;
  winnerId?: string;
  completed: boolean;
  position: number;
  history: Array<{ winnerId: string; newPosition: number }>;
};

export function generateBracket(playerIds: string[]): BracketMatch[] {
  const n = playerIds.length;
  if (n < 2) return [];

  // Find next power of 2
  let size = 1;
  while (size < n) size *= 2;

  const byes = size - n;

  // Shuffle players
  const shuffled = [...playerIds].sort(() => Math.random() - 0.5);

  // Seed: byes get null
  const seeds: (string | null)[] = [...shuffled];
  for (let i = 0; i < byes; i++) seeds.push(null);

  const matches: BracketMatch[] = [];
  let matchId = 0;

  const rounds = Math.log2(size);

  // Round 1 matches
  const round1: BracketMatch[] = [];
  for (let i = 0; i < size / 2; i++) {
    const a = seeds[i * 2];
    const b = seeds[i * 2 + 1];
    const isBye = b === null;
    const match: BracketMatch = {
      id: `m${++matchId}`,
      round: 1,
      slot: i,
      playerAId: a ?? undefined,
      playerBId: b ?? undefined,
      winnerId: isBye ? (a ?? undefined) : undefined,
      completed: isBye,
      position: 0,
      history: [],
    };
    matches.push(match);
    round1.push(match);
  }

  // Subsequent rounds
  let prevRound = round1;
  for (let r = 2; r <= rounds; r++) {
    const newRound: BracketMatch[] = [];
    for (let i = 0; i < prevRound.length / 2; i++) {
      const match: BracketMatch = {
        id: `m${++matchId}`,
        round: r,
        slot: i,
        playerAId: undefined,
        playerBId: undefined,
        winnerId: undefined,
        completed: false,
        position: 0,
        history: [],
      };
      matches.push(match);
      newRound.push(match);
    }
    prevRound = newRound;
  }

  return matches;
}

/**
 * Propagate winners through the bracket after a match completes.
 */
export function propagateWinner(
  matches: BracketMatch[],
  completedMatch: BracketMatch
): BracketMatch[] {
  const result = matches.map((m) => ({ ...m, history: [...m.history] }));
  const winner = completedMatch.winnerId;
  if (!winner) return result;

  // Find the next match this winner feeds into
  const nextRound = completedMatch.round + 1;
  const nextSlot = Math.floor(completedMatch.slot / 2);
  const isPlayerA = completedMatch.slot % 2 === 0;

  const nextMatch = result.find(
    (m) => m.round === nextRound && m.slot === nextSlot
  );
  if (nextMatch) {
    if (isPlayerA) {
      nextMatch.playerAId = winner;
    } else {
      nextMatch.playerBId = winner;
    }
    // Auto-advance if opponent is bye
    if (nextMatch.playerAId && !nextMatch.playerBId) {
      // wait for both
    }
  }

  return result;
}
