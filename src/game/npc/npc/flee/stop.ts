// GAME-NPC-FLEE-R004

/**
 * Stop fleeing when the threat is gone.
 * GAME-NPC-FLEE-R004
 */

import type { NpcId, Vec3 } from '../base-types.js';
import { getFleeState, setFleeStopped, isFleeing } from './trigger.js';

export interface ThreatCheckResult {
  npcId: NpcId;
  wasFleeing: boolean;
  threatStillPresent: boolean;
  stopped: boolean;
}

export interface ThreatCheckConfig {
  safeDistance: number;
  checkIntervalMs: number;
}

const defaultConfig: ThreatCheckConfig = {
  safeDistance: 3,
  checkIntervalMs: 1000,
};

const lastCheckTime = new Map<NpcId, number>();

/**
 * Stop fleeing when the threat is gone.
 * GAME-NPC-FLEE-R004
 */
export function stopFleeOnThreatRemoved(
  npcId: NpcId,
  threatPos: Vec3,
  npcPos: Vec3
): ThreatCheckResult {
  const wasFleeing = isFleeing(npcId);
  if (!wasFleeing) {
    return { npcId, wasFleeing: false, threatStillPresent: false, stopped: false };
  }

  const dx = npcPos.x - threatPos.x;
  const dy = npcPos.y - threatPos.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  const threatStillPresent = dist <= defaultConfig.safeDistance;

  if (!threatStillPresent) {
    setFleeStopped(npcId);
    return {
      npcId,
      wasFleeing: true,
      threatStillPresent: false,
      stopped: true,
    };
  }

  return {
    npcId,
    wasFleeing: true,
    threatStillPresent: true,
    stopped: false,
  };
}

/**
 * Check if threat is still present.
 * GAME-NPC-FLEE-R004
 */
export function checkThreat(npcId: NpcId, threatPos: Vec3, npcPos: Vec3): boolean {
  const dx = npcPos.x - threatPos.x;
  const dy = npcPos.y - threatPos.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist <= defaultConfig.safeDistance;
}

export function setThreatCheckConfig(config: Partial<ThreatCheckConfig>): void {
  Object.assign(defaultConfig, config);
}
