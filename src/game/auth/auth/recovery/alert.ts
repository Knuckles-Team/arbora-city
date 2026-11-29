// spec: GAME-AUTH-RECOVERY-R005
// <GAME-AUTH-RECOVERY-R005-001>
// <GAME-AUTH-RECOVERY-R005-002>
// <GAME-AUTH-RECOVERY-R005-003>

import type { PlayerId, IpAddress, SecurityAlert, SecurityAlertType, LocationInfo } from '../types.js';

/** Alert store */
const alertStore = new Map<PlayerId, SecurityAlert[]>();

/**
 * Send a security alert for suspicious login activity.
 * @param playerId - The affected player
 * @param type - Type of security alert
 * @param message - Human-readable message
 * @param ipAddress - Source IP of the activity
 * @param location - Optional location info
 * @returns The created alert
 */
export function sendSecurityAlert(
  playerId: PlayerId,
  type: SecurityAlertType,
  message: string,
  ipAddress: IpAddress,
  location?: LocationInfo,
): SecurityAlert {
  const alert: SecurityAlert = {
    alertId: generateAlertId(),
    playerId,
    type,
    message,
    timestamp: Date.now(),
    ipAddress,
    location,
  };

  const existing = alertStore.get(playerId) ?? [];
  existing.push(alert);
  alertStore.set(playerId, existing);

  return alert;
}

/**
 * Check if a suspicious login should trigger an alert.
 * Returns true if conditions warrant a security alert.
 */
export function shouldAlert(
  playerId: PlayerId,
  ipAddress: IpAddress,
  _location?: LocationInfo,
): boolean {
  const alerts = alertStore.get(playerId) ?? [];
  if (alerts.length === 0) return true; // First occurrence always alerts

  // Check for recent alerts from the same IP
  const recentAlerts = alerts.filter(a => Date.now() - a.timestamp < 3600_000);
  const sameIp = recentAlerts.some(a => a.ipAddress === ipAddress);

  // Alert if different IP within the hour
  return !sameIp;
}

/**
 * Get all security alerts for a player.
 */
export function getSecurityAlerts(playerId: PlayerId): SecurityAlert[] {
  return alertStore.get(playerId) ?? [];
}

/**
 * Clear alerts for a player (acknowledged).
 */
export function clearAlerts(playerId: PlayerId): void {
  alertStore.delete(playerId);
}

/**
 * Get alerts since a given timestamp.
 */
export function getAlertsSince(playerId: PlayerId, since: number): SecurityAlert[] {
  return (alertStore.get(playerId) ?? []).filter(a => a.timestamp >= since);
}

/**
 * Generate a unique alert ID.
 */
function generateAlertId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return 'alert_' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}
