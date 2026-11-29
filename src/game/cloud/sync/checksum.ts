// Shared checksum utility for cloud modules.

/**
 * Compute a simple hash checksum for a string.
 * Uses a djb2-like algorithm.
 * @param data - The data string.
 * @returns Hexadecimal checksum string.
 */
export function computeChecksum(data: string): string {
  let hash = 5381;
  for (let i = 0; i < data.length; i++) {
    hash = ((hash << 5) + hash + data.charCodeAt(i)) | 0;
  }
  // Convert to unsigned hex string
  return (hash >>> 0).toString(16).padStart(8, '0');
}
