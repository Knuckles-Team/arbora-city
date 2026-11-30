// GAME-MODES-BATTLE-ROYALE-R005 — Spawn loot items across the map

import { WorldPosition } from '../../types/mode.js';
import { getBRMatchState, BRLootItem } from './start.ts';

interface LootDropState {
  id: string;
  position: WorldPosition;
  type: string;
  pickedUp: boolean;
}

const lootDrops: Map<string, LootDropState> = new Map();

/**
 * Spawn loot items across the map.
 * GAME-MODES-BATTLE-ROYALE-R005
 */
export function spawnLoot(count: number): BRLootItem[] {
  const state = getBRMatchState();
  const items: BRLootItem[] = [];
  const types = ['weapon', 'health', 'ammo', 'shield'];
  const rarities: BRLootItem['rarity'][] = ['common', 'uncommon', 'rare', 'legendary'];

  for (let i = 0; i < count; i++) {
    const id = `loot-drop-${i}`;
    const item: BRLootItem = {
      id,
      position: { x: (Math.random() - 0.5) * 800, y: 0, z: (Math.random() - 0.5) * 800 },
      type: types[Math.floor(Math.random() * types.length)],
      rarity: rarities[Math.floor(Math.random() * rarities.length)],
    };
    items.push(item);

    lootDrops.set(id, {
      id,
      position: { ...item.position },
      type: item.type,
      pickedUp: false,
    });
  }

  return items;
}

/**
 * Get all currently available loot drops.
 */
export function getAvailableLoot(): BRLootItem[] {
  return Array.from(lootDrops.values())
    .filter(d => !d.pickedUp)
    .map(d => ({ id: d.id, position: d.position, type: d.type, rarity: 'common' } as BRLootItem));
}

/**
 * Pick up a loot item.
 */
export function pickUpLoot(id: string): boolean {
  const drop = lootDrops.get(id);
  if (!drop || drop.pickedUp) return false;
  drop.pickedUp = true;
  return true;
}

/**
 * Get all loot drop IDs.
 */
export function getAllLootIds(): string[] {
  return Array.from(lootDrops.keys());
}

/**
 * Get a specific loot drop.
 */
export function getLootDrop(id: string): LootDropState | undefined {
  return lootDrops.get(id);
}

/**
 * Clear all loot state (for testing).
 */
export function clearLootState(): void {
  lootDrops.clear();
}
