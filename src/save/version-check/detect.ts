// <GAME-SAVE-VERSION-CHECK-R001>-R001
import type { SaveSlotId, SaveSlotMetadata, VersionCheckResult } from '../../persistence/types.js';
import { CURRENT_SCHEMA_VERSION } from '../../persistence/types.js';

/**
 * Supported save file versions.
 */
const SUPPORTED_VERSIONS: number[] = [1, 2, 3, 4, 5];

/**
 * Detect the version of a save file.
 * @param metadata - The save slot metadata.
 * @returns The version check result.
 */
export function detectSaveVersion(metadata: SaveSlotMetadata): VersionCheckResult {
  const detectedVersion = metadata.version;
  const currentVersion = CURRENT_SCHEMA_VERSION;

  return {
    slotId: metadata.slotId,
    detectedVersion,
    currentVersion,
    isMatch: detectedVersion === currentVersion,
    needsUpgrade: detectedVersion < currentVersion,
  };
}

/**
 * Detect the version of a raw save data object.
 * @param data - The save data object.
 * @param slotId - The save slot identifier.
 * @returns The version check result.
 */
export function detectVersionFromData(
  data: Record<string, unknown>,
  slotId: SaveSlotId,
): VersionCheckResult {
  const detectedVersion = (data.version as number) ?? 1;
  const currentVersion = CURRENT_SCHEMA_VERSION;

  return {
    slotId,
    detectedVersion,
    currentVersion,
    isMatch: detectedVersion === currentVersion,
    needsUpgrade: detectedVersion < currentVersion,
  };
}

/**
 * Check if a version is supported.
 * @param version - The version to check.
 * @returns True if the version is supported.
 */
export function isSupportedVersion(version: number): boolean {
  return SUPPORTED_VERSIONS.includes(version);
}

/**
 * Check if an upgrade is available for a version.
 * @param version - The current version.
 * @returns True if an upgrade is available.
 */
export function hasUpgradePath(version: number): boolean {
  return version < CURRENT_SCHEMA_VERSION && isSupportedVersion(version);
}

/**
 * Get the upgrade steps needed from a version to the current version.
 * @param version - The starting version.
 * @returns Array of version numbers to step through.
 */
export function getUpgradePath(version: number): number[] {
  if (version >= CURRENT_SCHEMA_VERSION) return [];

  const steps: number[] = [];
  for (let v = version + 1; v <= CURRENT_SCHEMA_VERSION; v++) {
    steps.push(v);
  }
  return steps;
}
