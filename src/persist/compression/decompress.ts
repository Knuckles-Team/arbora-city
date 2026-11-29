// <GAME-PERSISTENCE-COMPRESSION-R003>-R003

/**
 * Decompress save data when reading.
 * Reverses the RLE compression applied by the compressor.
 * @param compressed - The compressed string.
 * @returns The decompressed string, or undefined on error.
 */
export function decompress(compressed: string): string | undefined {
  try {
    if (!compressed || compressed.length < 2) return compressed;

    // Parse level prefix
    if (compressed[0] !== 'L' || compressed[1] !== '|' || compressed.length < 3) {
      // Not a compressed string, return as-is
      return compressed;
    }

    const level = parseInt(compressed.substring(1, 2), 10);
    const payload = compressed.substring(3);

    if (isNaN(level) || level < 1 || level > 9) {
      return payload;
    }

    return rleDecompress(payload);
  } catch {
    return undefined;
  }
}

/**
 * Decompress raw compressed data.
 * @param compressed - The compressed string.
 * @returns The decompressed string.
 */
export function decompressData(compressed: string): string {
  const result = decompress(compressed);
  return result ?? compressed;
}

/**
 * Run-length decode the payload.
 * @param payload - The encoded payload.
 * @returns The decoded string.
 */
function rleDecompress(payload: string): string {
  const result: string[] = [];
  let i = 0;

  while (i < payload.length) {
    // Check for count:char format
    if (i + 1 < payload.length && payload[i + 1] === ':') {
      // Extract the count
      const colonIndex = i + 1;
      let numStart = i;
      while (i < payload.length && payload[i] !== ':') {
        i += 1;
      }
      const count = parseInt(payload.substring(numStart, i), 10);
      i += 1; // Skip ':'
      if (i < payload.length && !isNaN(count) && count > 0) {
        const char = payload[i];
        for (let j = 0; j < count; j++) {
          result.push(char);
        }
      }
    } else {
      result.push(payload[i]);
    }
    i += 1;
  }

  return result.join('');
}
