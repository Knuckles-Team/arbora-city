// <GAME-PERSISTENCE-R008>-R008
/**
 * Validate the integrity of save data by checking its checksum.
 * @param data - The data to validate.
 * @param checksum - The expected checksum.
 * @returns True if the checksum matches.
 */
export function validateSaveData(
  data: unknown,
  checksum: string,
): boolean {
  if (!checksum) return false;

  const serialized = JSON.stringify(data);
  const computed = computeChecksum(serialized);
  return computed === checksum;
}

/**
 * Compute a simple checksum for data integrity.
 * @param data - The data to checksum.
 * @returns Hex checksum string.
 */
export function computeChecksum(data: string): string {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}
