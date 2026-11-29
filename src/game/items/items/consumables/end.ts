// GAME-ITEMS-CONSUMABLES-R004 — End a buff when its duration expires
// spec: GAME-ITEMS-CONSUMABLES-R004

import { type BuffState } from './use.js';

export interface BuffEndResult {
  ended: boolean;
  buffId: string;
  reason: 'expired' | 'cancelled' | 'consumed';
  remainingBuffs: BuffState[];
}

/**
 * End (remove) a specific buff from the map by effect ID.
 */
export function endBuff(buffs: Map<string, BuffState>, effectId: string): BuffEndResult {
  const buff = buffs.get(effectId);
  if (!buff) {
    return { ended: false, buffId: effectId, reason: 'cancelled', remainingBuffs: [] };
  }

  buffs.delete(effectId);
  const remaining: BuffState[] = [];
  for (const b of buffs.values()) {
    if (b.durationRemaining > 0) {
      remaining.push(b);
    }
  }

  return { ended: true, buffId: effectId, reason: 'expired', remainingBuffs: remaining };
}

/**
 * End all expired buffs (duration <= 0).
 * Returns all buffs that were removed.
 */
export function endAllExpired(buffs: Map<string, BuffState>): BuffEndResult[] {
  const ended: BuffEndResult[] = [];
  const toRemove: string[] = [];

  for (const [effectId, buff] of buffs.entries()) {
    if (buff.durationRemaining <= 0) {
      toRemove.push(effectId);
    }
  }

  for (const effectId of toRemove) {
    const buff = buffs.get(effectId)!;
    buffs.delete(effectId);
    ended.push({
      ended: true,
      buffId: buff.effectId,
      reason: 'expired',
      remainingBuffs: [],
    });
  }

  return ended;
}

/**
 * Clear all buffs regardless of state.
 */
export function clearAllBuffs(buffs: Map<string, BuffState>): BuffEndResult[] {
  const ended: BuffEndResult[] = [];
  for (const [effectId, buff] of buffs.entries()) {
    buffs.delete(effectId);
    ended.push({
      ended: true,
      buffId: buff.effectId,
      reason: 'cancelled',
      remainingBuffs: [],
    });
  }
  return ended;
}
