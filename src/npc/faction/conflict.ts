// GAME-NPC-FACTION-R004

/**
 * Execute a conflict between factions.
 * GAME-NPC-FACTION-R004
 */

import type { FactionId } from '../base-types.js';
import { checkFactionRelationship, setFactionRelationship } from './relationship.js';
import { getAllFactions, getFaction } from './define.js';

export interface FactionConflict {
  factionA: FactionId;
  factionB: FactionId;
  conflictId: string;
  startedAt: number;
  resolved: boolean;
  outcome: string;
  scoreChange: number;
}

export interface ConflictConfig {
  defaultScoreChange: number;
  resolutionTimeMs: number;
}

const defaultConfig: ConflictConfig = {
  defaultScoreChange: -20,
  resolutionTimeMs: 60000,
};

const conflicts: FactionConflict[] = [];

/**
 * Execute a conflict between factions.
 * GAME-NPC-FACTION-R004
 */
export function executeFactionConflict(
  factionA: FactionId,
  factionB: FactionId
): FactionConflict {
  const existing = checkFactionRelationship(factionA, factionB);

  const scoreChange = defaultConfig.defaultScoreChange;
  existing.relationScore = Math.max(
    -100,
    existing.relationScore + scoreChange
  );

  if (existing.relationScore < -50) {
    existing.status = 'hostile';
  } else if (existing.relationScore < 0) {
    existing.status = 'neutral';
  }

  // Always sync via setFactionRelationship (mutates the same cached entry)
  const synced = checkFactionRelationship(factionA, factionB);
  synced.status = existing.status;
  synced.relationScore = Math.max(-100, Math.min(100, existing.relationScore));
  synced.lastUpdate = Date.now();

  const conflict: FactionConflict = {
    factionA,
    factionB,
    conflictId: `conflict-${Date.now()}`,
    startedAt: Date.now(),
    resolved: false,
    outcome: 'faction_relation_changed',
    scoreChange,
  };

  conflicts.push(conflict);
  return conflict;
}

export function getConflict(id: string): FactionConflict | undefined {
  return conflicts.find(c => c.conflictId === id);
}

export function getActiveConflicts(): FactionConflict[] {
  return conflicts.filter(c => !c.resolved);
}

export function resolveConflict(id: string): boolean {
  const conflict = conflicts.find(c => c.conflictId === id);
  if (conflict) {
    conflict.resolved = true;
    conflict.outcome = 'resolved';
    return true;
  }
  return false;
}

export function clearAllConflicts(): void {
  conflicts.length = 0;
}
