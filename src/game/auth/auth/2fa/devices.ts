// spec: GAME-AUTH-2FA-R005
// spec: GAME-AUTH-2FA-R006
// <GAME-AUTH-2FA-R005-001>
// <GAME-AUTH-2FA-R005-002>
// <GAME-AUTH-2FA-R005-003>
// <GAME-AUTH-2FA-R006-001>
// <GAME-AUTH-2FA-R006-002>
// <GAME-AUTH-2FA-R006-003>

import type { PlayerId, DeviceId, IpAddress, UserAgent, TrustedDevice } from '../types.js';

const MAX_DEVICES = 5;

/** Trusted devices keyed by player ID */
const deviceStore = new Map<PlayerId, TrustedDevice[]>();

/**
 * Manage trusted devices — add a device to the trusted list.
 * Maximum of 5 trusted devices per account.
 * @param playerId - The player's ID
 * @param deviceId - Unique device identifier
 * @param userAgent - Client user-agent
 * @param ipAddress - Client IP
 * @returns true if added, false if at limit or duplicate
 */
export function addTrustedDevice(
  playerId: PlayerId,
  deviceId: DeviceId,
  userAgent: UserAgent,
  ipAddress: IpAddress,
): boolean {
  const devices = deviceStore.get(playerId) ?? [];

  // Check for duplicate
  if (devices.some(d => d.deviceId === deviceId)) {
    return false;
  }

  // Enforce limit
  if (devices.length >= MAX_DEVICES) {
    return false;
  }

  devices.push({
    deviceId,
    userAgent,
    ipAddress,
    trustedAt: Date.now(),
  });

  deviceStore.set(playerId, devices);
  return true;
}

/**
 * Revoke trust from a previously trusted device.
 * @param playerId - The player's ID
 * @param deviceId - The device to untrust
 * @returns true if the device was found and removed, false otherwise
 */
export function revokeDeviceTrust(playerId: PlayerId, deviceId: DeviceId): boolean {
  const devices = deviceStore.get(playerId);
  if (!devices) return false;

  const filtered = devices.filter(d => d.deviceId !== deviceId);
  if (filtered.length === devices.length) {
    return false; // Device not found
  }

  deviceStore.set(playerId, filtered);
  return true;
}

/**
 * List all trusted devices for a player.
 */
export function listTrustedDevices(playerId: PlayerId): TrustedDevice[] {
  return deviceStore.get(playerId) ?? [];
}

/**
 * Check if a device is trusted.
 */
export function isDeviceTrusted(playerId: PlayerId, deviceId: DeviceId): boolean {
  return deviceStore.get(playerId)?.some(d => d.deviceId === deviceId) ?? false;
}

/**
 * Get the maximum number of trusted devices allowed.
 */
export function getMaxDevices(): number {
  return MAX_DEVICES;
}

/**
 * Clear all trusted devices (test helper).
 */
export function clearAllDevices(): void {
  deviceStore.clear();
}
