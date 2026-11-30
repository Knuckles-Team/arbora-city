// GAME-MODES-BATTLE-ROYALE-R001 — Start a battle royale game mode

import { WorldPosition } from '../../types/mode.js';

export interface BRZone {
  center: WorldPosition;
  radius: number;
  nextCenter?: WorldPosition;
  nextRadius?: number;
  shrinkPhase: 'initial' | 'shrinking' | 'stopped';
}

export interface BRLootItem {
  id: string;
  position: WorldPosition;
  type: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
}

export interface BRSettings {
  initialZoneRadius: number;
  minZoneRadius: number;
  shrinkIntervalMs: number;
  shrinkAmount: number;
  playerCount: number;
  lootSpawnCount: number;
}

export interface BRMatchState {
  status: 'idle' | 'active' | 'ended';
  settings: BRSettings;
  currentZone: BRZone;
  lootItems: BRLootItem[];
  playerCount: number;
  startTime: number;
}

let state: BRMatchState = {
  status: 'idle',
  settings: { initialZoneRadius: 1000, minZoneRadius: 50, shrinkIntervalMs: 60000, shrinkAmount: 100, playerCount: 100, lootSpawnCount: 50 },
  currentZone: { center: { x: 0, y: 0, z: 0 }, radius: 1000, shrinkPhase: 'initial' },
  lootItems: [],
  playerCount: 0,
  startTime: 0,
};

/**
 * Start a battle royale game mode.
 * GAME-MODES-BATTLE-ROYALE-R001
 */
export function startBRMatch(settings: Partial<BRSettings>): BRMatchState {
  // Merge settings, using defaults for any undefined values
  const mergedSettings = {
    initialZoneRadius: 1000,
    minZoneRadius: 50,
    shrinkIntervalMs: 60000,
    shrinkAmount: 100,
    playerCount: 100,
    lootSpawnCount: 50,
    ...settings,
  };

  state.status = 'active';
  state.settings = mergedSettings;
  state.currentZone = {
    center: { x: 0, y: 0, z: 0 },
    radius: mergedSettings.initialZoneRadius,
    shrinkPhase: 'initial',
  };
  state.startTime = Date.now();
  state.lootItems = generateLoot(mergedSettings.lootSpawnCount);
  return state;
}

function generateLoot(count: number): BRLootItem[] {
  const rarities: BRLootItem['rarity'][] = ['common', 'uncommon', 'rare', 'legendary'];
  const types = ['weapon', 'health', 'ammo', 'shield'];
  return Array.from({ length: count }, (_, i) => ({
    id: `loot-${i}`,
    position: { x: (Math.random() - 0.5) * 1000, y: 0, z: (Math.random() - 0.5) * 1000 },
    type: types[Math.floor(Math.random() * types.length)],
    rarity: rarities[Math.floor(Math.random() * rarities.length)],
  }));
}

/**
 * Get the current BR match state.
 */
export function getBRMatchState(): BRMatchState {
  return state;
}

/**
 * Set player count.
 */
export function setPlayerCount(count: number): void {
  state.playerCount = count;
}

/**
 * Get current player count.
 */
export function getPlayerCount(): number {
  return state.playerCount;
}

/**
 * Reset BR state (for testing).
 */
export function resetBRMatch(): void {
  state.status = 'idle';
  state.playerCount = 0;
  state.startTime = 0;
  state.lootItems = [];
  state.settings = { initialZoneRadius: 1000, minZoneRadius: 50, shrinkIntervalMs: 60000, shrinkAmount: 100, playerCount: 100, lootSpawnCount: 50 };
  state.currentZone = { center: { x: 0, y: 0, z: 0 }, radius: state.settings.initialZoneRadius, shrinkPhase: 'initial' };
}
