// GAME-MODES-CTF-R002 — Place flags at each team's base

import { getCTFMatchState } from './start.ts';
import type { CTFFlag, CTFBase } from './start.ts';

/**
 * Get the flag for a specific team.
 * GAME-MODES-CTF-R002
 */
export function getTeamFlag(team: 'red' | 'blue'): CTFFlag | null {
  const state = getCTFMatchState();
  if (!state) return null;

  return team === 'red' ? state.flags.red : state.flags.blue;
}

/**
 * Get the flag for a team by looking at which base owns it.
 */
export function getFlagByBase(baseId: string): CTFFlag | null {
  const state = getCTFMatchState();
  if (!state) return null;

  if (baseId === state.redBase.id) return state.flags.red;
  if (baseId === state.blueBase.id) return state.flags.blue;

  return null;
}

/**
 * Get both flags.
 */
export function getAllFlags(): { red: CTFFlag; blue: CTFFlag } | null {
  const state = getCTFMatchState();
  if (!state) return null;

  return { red: state.flags.red, blue: state.flags.blue };
}

/**
 * Get the base that owns a given flag.
 */
export function getFlagBase(flagId: string): CTFBase | null {
  const state = getCTFMatchState();
  if (!state) return null;

  if (flagId === state.flags.red.id) return state.redBase;
  if (flagId === state.flags.blue.id) return state.blueBase;

  return null;
}
