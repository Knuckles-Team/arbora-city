// GAME-NPC-FACTION-R001

/**
 * Faction definition.
 * GAME-NPC-FACTION-R001
 */

import type { FactionId } from '../base-types.js';

export interface Faction {
  id: FactionId;
  name: string;
  description: string;
  members: string[];
  goals: string[];
  color: string;
  active: boolean;
}

export type FactionStatus = 'hostile' | 'neutral' | 'friendly' | 'ally';

const factions = new Map<FactionId, Faction>();
let factionIdCounter = 0;

/**
 * Define a faction with members and goals.
 * GAME-NPC-FACTION-R001
 */
export function defineFaction(
  name: string,
  description: string,
  goals: string[],
  color: string = '#808080'
): Faction {
  const id = `faction-${++factionIdCounter}`;
  const faction: Faction = {
    id,
    name,
    description,
    members: [],
    goals,
    color,
    active: true,
  };
  factions.set(id, faction);
  return faction;
}

export function getFaction(id: FactionId): Faction | undefined {
  return factions.get(id);
}

export function getAllFactions(): Faction[] {
  return Array.from(factions.values()).filter(f => f.active);
}

export function removeFaction(id: FactionId): boolean {
  return factions.delete(id);
}

export function addMember(factionId: FactionId, memberId: string): boolean {
  const faction = factions.get(factionId);
  if (!faction) return false;
  if (faction.members.includes(memberId)) return false;
  faction.members.push(memberId);
  return true;
}

export function removeMember(factionId: FactionId, memberId: string): boolean {
  const faction = factions.get(factionId);
  if (!faction) return false;
  const idx = faction.members.indexOf(memberId);
  if (idx >= 0) {
    faction.members.splice(idx, 1);
    return true;
  }
  return false;
}

export function disableFaction(id: FactionId): boolean {
  const faction = factions.get(id);
  if (faction) {
    faction.active = false;
    return true;
  }
  return false;
}
