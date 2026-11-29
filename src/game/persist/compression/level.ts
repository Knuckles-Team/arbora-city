// <GAME-PERSISTENCE-COMPRESSION-R002>-R002

import { DEFAULT_COMPRESSION_LEVEL } from '../../persistence/types.js';

/** Current compression level (1-9). Default: 6. */
let compressionLevel: number = DEFAULT_COMPRESSION_LEVEL;

/**
 * Set the compression level.
 * Valid range: 1 (fastest, least compression) to 9 (slowest, best compression).
 * @param level - The compression level.
 */
export function setCompressionLevel(level: number): void {
  compressionLevel = Math.max(1, Math.min(9, level));
}

/**
 * Get the current compression level.
 * @returns The current compression level (1-9).
 */
export function getCompressionLevel(): number {
  return compressionLevel;
}
