// GAME-GAMEMODE-VOTE-TIME-R002 — Display time extension options

import { getTimeVoteState } from './initiate.ts';

export interface TimeOptionDisplay {
  id: string;
  label: string;
  minutes: number;
  votes: number;
  totalVotes: number;
}

/**
 * Display time options.
 * GAME-GAMEMODE-VOTE-TIME-R002
 */
export function getTimeOptions(): TimeOptionDisplay[] {
  const s = getTimeVoteState();
  if (!s) return [];

  const totalVotes = s.votesFor.length;
  return s.options.map(o => ({
    id: o.id,
    label: o.label,
    minutes: o.minutes,
    votes: o.votes,
    totalVotes,
  }));
}

/**
 * Get the leading time option.
 */
export function getLeadingOption(): TimeOptionDisplay | null {
  const options = getTimeOptions();
  if (options.length === 0) return null;
  return options.reduce((best, current) => current.votes > best.votes ? current : best);
}

/**
 * Get vote progress.
 */
export function getVoteProgress(): { current: number; needed: number } {
  const s = getTimeVoteState();
  if (!s) return { current: 0, needed: 0 };
  return { current: s.votesFor.length, needed: s.threshold };
}
