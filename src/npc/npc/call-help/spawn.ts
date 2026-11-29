// GAME-NPC-CALL-HELP-R003

/**
 * Spawn reinforcement NPCs for help calls.
 * GAME-NPC-CALL-HELP-R003
 */

import type { NpcId, Vec3 } from '../base-types.js';

export interface ReinforcementSpawnConfig {
  spawnRadius: number;
  maxReinforcements: number;
  spawnDelayMs: number;
}

export interface ReinforcementSpawn {
  callId: string;
  origin: Vec3;
  reinforcements: NpcId[];
  spawned: number;
  maxToSpawn: number;
  delayMs: number;
}

const defaultConfig: ReinforcementSpawnConfig = {
  spawnRadius: 10,
  maxReinforcements: 4,
  spawnDelayMs: 3000,
};

const pendingSpawns = new Map<string, ReinforcementSpawn>();
let reinforcementIdCounter = 0;

/**
 * Spawn reinforcement NPCs near a distress call origin.
 * GAME-NPC-CALL-HELP-R003
 */
export function spawnReinforcements(
  callId: string,
  origin: Vec3
): ReinforcementSpawn {
  const spawnId = `reinforce-${++reinforcementIdCounter}`;

  const spawn: ReinforcementSpawn = {
    callId,
    origin: { ...origin },
    reinforcements: [],
    spawned: 0,
    maxToSpawn: defaultConfig.maxReinforcements,
    delayMs: defaultConfig.spawnDelayMs,
  };

  pendingSpawns.set(spawnId, spawn);
  return spawn;
}

export function addReinforcementSpawned(
  spawnId: string,
  npcId: NpcId
): boolean {
  const spawn = pendingSpawns.get(spawnId);
  if (!spawn) return false;
  if (spawn.spawned >= spawn.maxToSpawn) return false;
  spawn.reinforcements.push(npcId);
  spawn.spawned++;
  return true;
}

export function getReinforcementStatus(
  spawnId: string
): ReinforcementSpawn | undefined {
  return pendingSpawns.get(spawnId);
}

export function clearSpawn(spawnId: string): boolean {
  return pendingSpawns.delete(spawnId);
}

export function getAllPendingSpawns(): ReinforcementSpawn[] {
  return Array.from(pendingSpawns.values());
}

export function spawnForCall(
  callId: string,
  origin: Vec3,
  maxCount: number = defaultConfig.maxReinforcements
): ReinforcementSpawn {
  const spawn = spawnReinforcements(callId, origin);
  spawn.maxToSpawn = maxCount;
  return spawn;
}

export function setConfig(config: Partial<ReinforcementSpawnConfig>): void {
  Object.assign(defaultConfig, config);
}
