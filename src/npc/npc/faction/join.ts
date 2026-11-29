// GAME-NPC-FACTION-R005

/**
 * Allow the player to join a faction.
 * GAME-NPC-FACTION-R005
 */

import type { NpcId } from '../base-types.js';
import { assignNpcToFaction, getNpcFaction } from './assign.js';
import { getFaction, addMember } from './define.js';

export interface JoinResult {
  npcId: NpcId;
  factionId: string;
  success: boolean;
  message: string;
}

/**
 * Allow the player to join a faction.
 * GAME-NPC-FACTION-R005
 */
export function joinFaction(
  playerNpcId: NpcId,
  factionId: string
): JoinResult {
  const faction = getFaction(factionId);
  if (!faction) {
    return {
      npcId: playerNpcId,
      factionId,
      success: false,
      message: `Faction '${factionId}' does not exist`,
    };
  }

  const existing = getNpcFaction(playerNpcId);
  if (existing) {
    return {
      npcId: playerNpcId,
      factionId,
      success: false,
      message: `Already in faction '${existing.factionId}'`,
    };
  }

  try {
    assignNpcToFaction(playerNpcId, factionId);
    return {
      npcId: playerNpcId,
      factionId,
      success: true,
      message: `Joined faction '${faction.name}'`,
    };
  } catch {
    return {
      npcId: playerNpcId,
      factionId,
      success: false,
      message: `Failed to join faction '${factionId}'`,
    };
  }
}

export function leaveFaction(npcId: NpcId): JoinResult {
  const existing = getNpcFaction(npcId);
  if (!existing) {
    return {
      npcId,
      factionId: '',
      success: false,
      message: 'Not in a faction',
    };
  }

  const faction = getFaction(existing.factionId);
  if (faction) {
    addMember(existing.factionId, npcId);
  }

  return {
    npcId,
    factionId: existing.factionId,
    success: true,
    message: `Left faction '${faction?.name || existing.factionId}'`,
  };
}
