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
};

export function generateBracket(playerIds: string[]): BracketMatch[] {
  const n = playerIds.length;
  if (n < 2) return [];

  // Find next power of 2
  let size = 1;
  while (size < n) size *= 2;

  const byes = size - n;
  const numMatches = size / 2;

  // Shuffle players
  const shuffled = [...playerIds].sort(() => Math.random() - 0.5);

  // Spread the byes across round 1 so every match has at least one real player.
  // byes <= numMatches always holds, so each bye gets its own match.
  const byeSlots = new Set<number>();
  if (byes > 0) {
    const stride = numMatches / byes;
    for (let i = 0; i < byes; i++) byeSlots.add(Math.floor(i * stride));
  }

  const matches: BracketMatch[] = [];
  let matchId = 0;

  const rounds = Math.log2(size);

  // Round 1 matches
  const round1: BracketMatch[] = [];
  let cursor = 0;
  for (let i = 0; i < numMatches; i++) {
    const isBye = byeSlots.has(i);
    const a = shuffled[cursor++];
    const b = isBye ? undefined : shuffled[cursor++];
    const match: BracketMatch = {
      id: `m${++matchId}`,
      round: 1,
      slot: i,
      playerAId: a,
      playerBId: b,
      winnerId: isBye ? a : undefined,
      completed: isBye,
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
      };
      matches.push(match);
      newRound.push(match);
    }
    prevRound = newRound;
  }

  // Advance bye winners into round 2 immediately — they never play a match,
  // so nothing else will ever propagate them.
  let seeded = matches;
  for (const m of round1) {
    if (m.completed && m.winnerId) {
      seeded = propagateWinner(seeded, m);
    }
  }

  return seeded;
}

/**
 * Propagate winners through the bracket after a match completes.
 */
export function propagateWinner(
  matches: BracketMatch[],
  completedMatch: BracketMatch
): BracketMatch[] {
  const result = matches.map((m) => ({ ...m }));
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
  }

  return result;
}
