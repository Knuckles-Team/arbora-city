// GAME-NPC-CALL-HELP-R001

/**
 * Distress sound / call for help.
 * GAME-NPC-CALL-HELP-R001
 */

import type { NpcId, HelpCall } from '../base-types.js';

export interface HelpCallConfig {
  maxRange: number;
  maxResponders: number;
  severityWeight: number;
}

export interface HelpCallState {
  callId: string;
  status: 'active' | 'resolving' | 'resolved' | 'expired';
  startTime: number;
  endTime?: number;
  responders: NpcId[];
}

const defaultConfig: HelpCallConfig = {
  maxRange: 15,
  maxResponders: 10,
  severityWeight: 2,
};

const activeCalls = new Map<string, HelpCallState>();
const helpCallRegistry = new Map<NpcId, string[]>();
let callIdCounter = 0;

/**
 * Play a distress sound / initiate a call for help.
 * GAME-NPC-CALL-HELP-R001
 */
export function playDistressCall(
  npcId: NpcId,
  reason: string,
  severity: number,
  originTileX: number,
  originTileY: number
): HelpCall {
  const callId = `help-${++callIdCounter}`;

  const helpCall: HelpCall = {
    id: callId,
    requesterId: npcId,
    originTile: { x: originTileX, y: originTileY },
    reason,
    severity,
    timestamp: Date.now(),
    responders: [],
    resolved: false,
  };

  activeCalls.set(callId, {
    callId,
    status: 'active',
    startTime: helpCall.timestamp,
    responders: [],
  });

  // Track calls per requester
  const existing = helpCallRegistry.get(npcId) || [];
  existing.push(callId);
  helpCallRegistry.set(npcId, existing);

  return helpCall;
}

export function getActiveCall(callId: string): HelpCallState | undefined {
  return activeCalls.get(callId);
}

export function getAllActiveCalls(): HelpCallState[] {
  return Array.from(activeCalls.values()).filter(c => c.status === 'active');
}

export function getActiveCallsForNpc(npcId: NpcId): HelpCallState[] {
  const ids = helpCallRegistry.get(npcId);
  if (!ids) return [];
  return ids
    .map(id => activeCalls.get(id))
    .filter((c): c is HelpCallState => c !== undefined);
}

export function resolveCall(callId: string): boolean {
  const state = activeCalls.get(callId);
  if (!state) return false;
  state.status = 'resolved';
  state.endTime = Date.now();
  return true;
}

export function expireCall(callId: string): boolean {
  const state = activeCalls.get(callId);
  if (!state) return false;
  state.status = 'expired';
  state.endTime = Date.now();
  return true;
}

export function removeCall(callId: string): boolean {
  const removed = activeCalls.delete(callId);
  if (removed) {
    for (const entries of helpCallRegistry.values()) {
      const idx = entries.indexOf(callId);
      if (idx >= 0) entries.splice(idx, 1);
    }
  }
  return removed;
}

export function addResponder(callId: string, npcId: NpcId): boolean {
  const state = activeCalls.get(callId);
  if (!state) return false;
  if (state.responders.length >= defaultConfig.maxResponders) return false;
  state.responders.push(npcId);
  return true;
}
