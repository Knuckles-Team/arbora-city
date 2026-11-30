// GAME-NPC-FACTION-R003

/**
 * Check the relationship between two factions.
 * GAME-NPC-FACTION-R003
 */

import type { FactionId } from '../base-types.js';
import { getFaction, getAllFactions } from './define.js';
import { FactionStatus } from './define.js';

export interface FactionRelationship {
  factionA: FactionId;
  factionB: FactionId;
  status: FactionStatus;
  relationScore: number; // -100 to 100
  lastUpdate: number;
}

const relationships = new Map<string, FactionRelationship>();

/**
 * Check the relationship between two factions.
 * GAME-NPC-FACTION-R003
 */
export function checkFactionRelationship(
  factionA: FactionId,
  factionB: FactionId
): FactionRelationship {
  if (factionA === factionB) {
    return {
      factionA,
      factionB,
      status: 'ally',
      relationScore: 100,
      lastUpdate: Date.now(),
    };
  }

  const key = getRelationshipKey(factionA, factionB);
  const existing = relationships.get(key);
  if (existing) {
    return existing;
  }

  // Default: neutral relationship
  const relationship: FactionRelationship = {
    factionA,
    factionB,
    status: 'neutral',
    relationScore: 0,
    lastUpdate: Date.now(),
  };

  relationships.set(key, relationship);
  return relationship;
}

export function setFactionRelationship(
  factionA: FactionId,
  factionB: FactionId,
  status: FactionStatus,
  score: number
): void {
  const relationship = checkFactionRelationship(factionA, factionB);
  relationship.status = status;
  relationship.relationScore = Math.max(-100, Math.min(100, score));
  relationship.lastUpdate = Date.now();
}

export function isHostileRelation(factionA: FactionId, factionB: FactionId): boolean {
  const rel = checkFactionRelationship(factionA, factionB);
  return rel.status === 'hostile';
}

export function isFriendlyRelation(factionA: FactionId, factionB: FactionId): boolean {
  const rel = checkFactionRelationship(factionA, factionB);
  return rel.status === 'friendly' || rel.status === 'ally';
}

export function getAllRelationships(): FactionRelationship[] {
  return Array.from(relationships.values());
}

export function clearAllRelationships(): void {
  relationships.clear();
}

function getRelationshipKey(a: FactionId, b: FactionId): string {
  return [a, b].sort().join(':');
}
