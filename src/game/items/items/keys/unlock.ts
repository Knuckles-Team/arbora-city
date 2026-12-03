// CITY-INTERIORS-R008.4 — Unlock a door with a key
// spec: CITY-INTERIORS-R008.4

export interface DoorState {
  doorId: string;
  locked: boolean;
  requiredKeyId: string | null;
  opensToZone: string;
}

export interface UnlockDoorResult {
  success: boolean;
  doorId: string;
  unlocked: boolean;
  error?: string;
}

/**
 * Unlock a door given a matching key.
 * The door manager checks if the door's required key matches the provided key.
 */
export function unlockDoor(
  door: DoorState,
  keyDefinitionId: string,
): UnlockDoorResult {
  if (!door.locked) {
    return { success: false, doorId: door.doorId, unlocked: false, error: 'Door is not locked' };
  }

  if (door.requiredKeyId !== keyDefinitionId) {
    return { success: false, doorId: door.doorId, unlocked: false, error: `Key ${keyDefinitionId} does not match required key for door ${door.doorId}` };
  }

  door.locked = false;
  return { success: true, doorId: door.doorId, unlocked: true };
}

/**
 * Lock a door.
 */
export function lockDoor(door: DoorState): void {
  door.locked = true;
}

/** Check if a door is locked. */
export function isDoorLocked(door: DoorState): boolean {
  return door.locked;
}

/** List all doors and their lock states. */
export function listDoors(doors: Map<string, DoorState>): Array<{ doorId: string; locked: boolean; opensToZone: string }> {
  const result: Array<{ doorId: string; locked: boolean; opensToZone: string }> = [];
  for (const door of doors.values()) {
    result.push({ doorId: door.doorId, locked: door.locked, opensToZone: door.opensToZone });
  }
  return result;
}
