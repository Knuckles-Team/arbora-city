// <GAME-SAVE-VERSION-CHECK-R002>-R002
import type { SaveSlotId, VersionCheckResult, SaveSlotMetadata } from '../../persistence/types.js';
import { detectSaveVersion, detectVersionFromData } from './detect.js';
import { upgradeSaveVersion } from './upgrade.js';

/**
 * Handle a version mismatch by determining the appropriate action.
 * @param slotId - The save slot identifier.
 * @param metadata - The save slot metadata.
 * @param data - The raw save data.
 * @returns An action to take: 'upgrade', 'reject', or 'proceed'.
 */
export function handleVersionMismatch(
  slotId: SaveSlotId,
  metadata?: SaveSlotMetadata,
  data?: Record<string, unknown>,
): { action: string; details: string } {
  let result: VersionCheckResult;

  if (metadata) {
    result = detectSaveVersion(metadata);
  } else if (data) {
    result = detectVersionFromData(data, slotId);
  } else {
    return {
      action: 'reject',
      details: 'No save data or metadata provided',
    };
  }

  // Version matches — proceed normally
  if (result.isMatch) {
    return {
      action: 'proceed',
      details: `Save is at current version ${result.currentVersion}`,
    };
  }

  // Version is older — upgrade available
  if (result.needsUpgrade) {
    if (data) {
      // Upgrade the data
      upgradeSaveVersion(data);
      return {
        action: 'upgrade',
        details: `Upgrading from version ${result.detectedVersion} to ${result.currentVersion}`,
      };
    }

    return {
      action: 'upgrade_needed',
      details: `Save is at version ${result.detectedVersion}, current is ${result.currentVersion}. Data required for upgrade.`,
    };
  }

  // Future version — reject
  return {
    action: 'reject',
    details: `Save is at version ${result.detectedVersion} which is higher than current ${result.currentVersion}. This save may be incompatible.`,
  };
}
