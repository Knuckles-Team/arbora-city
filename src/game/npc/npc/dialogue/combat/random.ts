// GAME-NPC-DIALOGUE-COMBAT-R006

/**
 * Randomly select combat dialogue from a pool.
 * GAME-NPC-DIALOGUE-COMBAT-R006
 */

import type { NpcId } from '../../base-types.js';

export type CombatDialogueType =
  | 'alert'
  | 'attack'
  | 'retreat'
  | 'banter'
  | 'death';

export interface CombatDialoguePool {
  type: CombatDialogueType;
  enabled: boolean;
}

const pools: CombatDialoguePool[] = [
  { type: 'alert', enabled: true },
  { type: 'attack', enabled: true },
  { type: 'retreat', enabled: true },
  { type: 'banter', enabled: true },
  { type: 'death', enabled: true },
];

/**
 * Randomly select combat dialogue from a pool.
 * GAME-NPC-DIALOGUE-COMBAT-R006
 */
export function randomCombatDialogue(
  _npcId: NpcId
): CombatDialogueType {
  const enabled = pools.filter(p => p.enabled);
  const selected = enabled[Math.floor(Math.random() * enabled.length)];
  return selected.type;
}

export function setPoolEnabled(type: CombatDialogueType, enabled: boolean): void {
  const pool = pools.find(p => p.type === type);
  if (pool) {
    pool.enabled = enabled;
  }
}

export function getAllPools(): CombatDialoguePool[] {
  return [...pools];
}
