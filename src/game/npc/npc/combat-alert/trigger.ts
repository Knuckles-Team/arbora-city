// GAME-NPC-COMBAT-ALERT-R001

/**
 * Combat alert trigger.
 * GAME-NPC-COMBAT-ALERT-R001
 */

import type { NpcId, AlertSeverity, AlertEvent } from '../base-types.js';

export interface AlertTriggerConfig {
  minSeverity: AlertSeverity;
  includeAllies: boolean;
  broadcastRadius: number;
}

export interface CombatAlertContext {
  originNpcId: NpcId;
  originTileX: number;
  originTileY: number;
  severity: AlertSeverity;
  description: string;
  timestamp: number;
}

const defaultConfig: AlertTriggerConfig = {
  minSeverity: 'minor',
  includeAllies: true,
  broadcastRadius: 20,
};

const activeAlerts = new Map<string, AlertEvent>();
let alertIdCounter = 0;

/**
 * Trigger a combat alert from an NPC.
 * GAME-NPC-COMBAT-ALERT-R001
 */
export function triggerCombatAlert(ctx: CombatAlertContext): AlertEvent {
  const event: AlertEvent = {
    id: `alert-${++alertIdCounter}`,
    severity: ctx.severity,
    originNpcId: ctx.originNpcId,
    description: ctx.description,
    originTile: { x: ctx.originTileX, y: ctx.originTileY },
    broadcastRadius: defaultConfig.broadcastRadius,
    timestamp: ctx.timestamp || Date.now(),
    acknowledged: false,
  };
  activeAlerts.set(event.id, event);
  return event;
}

export function acknowledgeAlert(alertId: string): void {
  const event = activeAlerts.get(alertId);
  if (event) {
    event.acknowledged = true;
  }
}

export function getActiveAlert(id: string): AlertEvent | undefined {
  return activeAlerts.get(id);
}

export function getAllActiveAlerts(): ReadonlyArray<AlertEvent> {
  return Array.from(activeAlerts.values());
}

export function clearAlert(id: string): boolean {
  return activeAlerts.delete(id);
}

export function clearAllAlerts(): void {
  activeAlerts.clear();
}
