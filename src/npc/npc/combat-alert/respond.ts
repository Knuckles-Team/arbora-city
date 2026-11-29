// GAME-NPC-COMBAT-ALERT-R003

/**
 * Alert response behavior for NPCs.
 * GAME-NPC-COMBAT-ALERT-R003
 */

import type { NpcId } from '../base-types.js';

export type ResponseAction = 'investigate' | 'flee' | 'join_combat' | 'hide';

export interface AlertResponse {
  npcId: NpcId;
  alertId: string;
  action: ResponseAction;
  urgency: number;     // 0-1
  arrived: boolean;
  responseTime: number;  // ms
}

export interface ResponseConfig {
  defaultAction: ResponseAction;
  fleeThreshold: number; // severity above which NPCs flee
  joinThreshold: number; // severity below which NPCs join combat
}

const defaultConfig: ResponseConfig = {
  defaultAction: 'investigate',
  fleeThreshold: 0.8,
  joinThreshold: 0.3,
};

const responses = new Map<NpcId, AlertResponse>();

/**
 * Have an NPC respond to a combat alert.
 * GAME-NPC-COMBAT-ALERT-R003
 */
export function respondToAlert(
  npcId: NpcId,
  alertId: string,
  severity: number
): AlertResponse {
  let action: ResponseAction = defaultConfig.defaultAction;

  if (severity >= defaultConfig.fleeThreshold) {
    action = 'flee';
  } else if (severity >= defaultConfig.joinThreshold) {
    action = 'join_combat';
  } else {
    action = 'investigate';
  }

  const response: AlertResponse = {
    npcId,
    alertId,
    action,
    urgency: severity,
    arrived: false,
    responseTime: Date.now(),
  };

  responses.set(npcId, response);
  return response;
}

export function getResponse(npcId: NpcId): AlertResponse | undefined {
  return responses.get(npcId);
}

export function markArrived(npcId: NpcId): boolean {
  const response = responses.get(npcId);
  if (response) {
    response.arrived = true;
    return true;
  }
  return false;
}

export function getResponsesForAlert(alertId: string): AlertResponse[] {
  const result: AlertResponse[] = [];
  for (const r of responses.values()) {
    if (r.alertId === alertId) {
      result.push(r);
    }
  }
  return result;
}

export function clearResponse(npcId: NpcId): boolean {
  return responses.delete(npcId);
}

export function clearAllResponses(): void {
  responses.clear();
}

export function setAlertRespondConfig(config: Partial<ResponseConfig>): void {
  Object.assign(defaultConfig, config);
}
