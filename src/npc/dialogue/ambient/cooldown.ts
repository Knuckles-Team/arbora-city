// GAME-NPC-DIALOGUE-AMBIENT-R005

/**
 * Set a cooldown between ambient dialogues.
 * GAME-NPC-DIALOGUE-AMBIENT-R005
 */

import type { NpcId } from '../../base-types.js';

export interface CooldownEntry {
  npcId: NpcId;
  cooldownUntil: number;
}

const cooldowns = new Map<NpcId, CooldownEntry>();
let globalCooldownMs = 30000; // 30 seconds default

/**
 * Set a cooldown between ambient dialogues.
 * GAME-NPC-DIALOGUE-AMBIENT-R005
 */
export function setCooldown(npcId: NpcId): void {
  cooldowns.set(npcId, {
    npcId,
    cooldownUntil: Date.now() + globalCooldownMs,
  });
}

export function canPlayDialogue(npcId: NpcId): boolean {
  const entry = cooldowns.get(npcId);
  if (!entry) return true;
  return Date.now() >= entry.cooldownUntil;
}

export function isOnCooldown(npcId: NpcId): boolean {
  const entry = cooldowns.get(npcId);
  if (!entry) return false;
  return Date.now() < entry.cooldownUntil;
}

export function clearCooldown(npcId: NpcId): void {
  cooldowns.delete(npcId);
}

export function clearAllCooldowns(): void {
  cooldowns.clear();
}

export function setGlobalCooldown(ms: number): void {
  globalCooldownMs = Math.max(1000, ms);
}

export function getRemainingCooldown(npcId: NpcId): number {
  const entry = cooldowns.get(npcId);
  if (!entry) return 0;
  return Math.max(0, entry.cooldownUntil - Date.now());
}
