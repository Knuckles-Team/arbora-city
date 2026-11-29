// GAME-NPC-FLEE-R001

/**
 * Flee trigger for NPCs.
 * GAME-NPC-FLEE-R001
 */

import type { NpcId } from '../base-types.js';

export type FleeState = 'idle' | 'fleeing' | 'stopped';

export interface FleeTriggerConfig {
  threatDistance: number;
  fleeDuration: number;   // ms
  minThreatSeverity: number;
}

export interface FleeRequest {
  npcId: NpcId;
  threatNpcId: NpcId;
  threatPositionX: number;
  threatPositionY: number;
  threatSeverity: number;
  startTime: number;
}

const defaultConfig: FleeTriggerConfig = {
  threatDistance: 10,
  fleeDuration: 10000,
  minThreatSeverity: 0.3,
};

const fleeStates = new Map<NpcId, { state: FleeState; request: FleeRequest }>();

/**
 * Trigger an NPC to flee from a threat.
 * GAME-NPC-FLEE-R001
 */
export function triggerFlee(request: FleeRequest): FleeRequest {
  if (request.threatSeverity < defaultConfig.minThreatSeverity) {
    throw new Error(
      `Threat severity ${request.threatSeverity} below minimum ${defaultConfig.minThreatSeverity}`
    );
  }

  fleeStates.set(request.npcId, {
    state: 'fleeing',
    request,
  });

  return request;
}

export function getFleeState(npcId: NpcId): { state: FleeState; request: FleeRequest } | undefined {
  return fleeStates.get(npcId);
}

export function isFleeing(npcId: NpcId): boolean {
  const entry = fleeStates.get(npcId);
  return entry?.state === 'fleeing';
}

export function setFleeStopped(npcId: NpcId): boolean {
  const entry = fleeStates.get(npcId);
  if (entry) {
    entry.state = 'stopped';
    return true;
  }
  return false;
}

export function clearFleeState(npcId: NpcId): void {
  fleeStates.delete(npcId);
}

export function clearAllFleeStates(): void {
  fleeStates.clear();
}

export function tickFleeTimers(now: number = Date.now()): void {
  for (const [, entry] of fleeStates) {
    if (entry.state === 'fleeing') {
      if (now - entry.request.startTime >= defaultConfig.fleeDuration) {
        entry.state = 'stopped';
      }
    }
  }
}
