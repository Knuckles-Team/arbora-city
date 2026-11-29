// <GAME-PERSISTENCE-COMPRESSION-R001>-R001

import { getCompressionLevel } from './level.js';

/**
 * Compress save data before writing.
 * Uses a simple run-length encoding for MVP; replace with lz-string or brotli in production.
 * @param data - The data to compress (will be JSON-stringified).
 * @returns The compressed string, or undefined on error.
 */
export function compress(data: unknown): string | undefined {
  try {
    const json = JSON.stringify(data);
    const level = getCompressionLevel();
    return rleCompress(json, level);
  } catch {
    return undefined;
  }
}

/**
 * Compress raw string data.
 * @param raw - The string to compress.
 * @returns The compressed string.
 */
export function compressData(raw: string): string {
  const level = getCompressionLevel();
  return rleCompress(raw, level);
}

/**
 * Run-length encode compression with level-aware grouping.
 * Higher levels use larger group sizes for better compression at the cost of speed.
 * @param data - The input string.
 * @param level - Compression level (1-9).
 * @returns The compressed string.
 */
function rleCompress(data: string, level: number): string {
  if (data.length === 0) return '';

  // Use different group sizes based on level
  const groupSize = Math.max(2, 6 - Math.floor(level / 2));

  const result: string[] = [];
  let i = 0;

  while (i < data.length) {
    const char = data[i];
    let count = 1;

    // Count consecutive runs
    while (i + count < data.length && data[i + count] === char) {
      count += 1;
    }

    // Encode as: char followed by count (if count > 1 and level > 3)
    if (count > 1 && level > 3) {
      result.push(`${count}:${char}`);
    } else {
      result.push(char);
    }

    i += count;
  }

  // Prepend level byte
  return `L${level}|${result.join('')}`;
}
