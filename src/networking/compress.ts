// <SPEC-GAME-NETWORKING-R009>
// <SPEC-GAME-NETWORKING-BANDWIDTH-R002>

/**
 * Simple run-length encoding (RLE) compression for game messages.
 * Works well with repeated game state patterns (e.g. tile maps, positions).
 */

/**
 * Compress a payload using simple RLE.
 * Repeated runs of the same byte are encoded as [count, value].
 * Runs longer than 127 are split into multiple chunks.
 * Non-repeating bytes are prefixed with 128.
 *
 * @returns compressed data, or the original if compression makes it larger.
 */
export function compress(data: Uint8Array): Uint8Array {
  if (data.length === 0) return new Uint8Array(0);
  if (data.length <= 4) return data;

  const output: number[] = [];
  let i = 0;

  while (i < data.length) {
    const current = data[i];
    let runLength = 1;

    // Count run of same byte
    while (i + runLength < data.length && data[i + runLength] === current && runLength < 127) {
      runLength++;
    }

    if (runLength > 1) {
      // Run encoding: 0x00..0x7F = count-1, then byte value
      output.push(runLength - 1, current);
      i += runLength;
    } else {
      // Single byte: skip non-repeating, but if we have several, group them
      let singleRun = 1;
      while (i + singleRun < data.length &&
             data[i + singleRun] !== data[i + singleRun - 1] &&
             singleRun < 127) {
        singleRun++;
      }
      // Mark as non-run: 0x80 | count (0-indexed)
      output.push(128 + singleRun - 1);
      for (let j = 0; j < singleRun; j++) {
        output.push(data[i]);
        i++;
      }
    }
  }

  const compressed = new Uint8Array(output);

  // Don't compress if it got bigger
  if (compressed.length >= data.length) {
    return data;
  }

  return compressed;
}

/**
 * Decompress RLE-encoded data.
 */
export function decompress(data: Uint8Array): Uint8Array {
  if (data.length === 0) return new Uint8Array(0);

  const output: number[] = [];
  let i = 0;

  while (i < data.length) {
    const header = data[i];
    i++;

    if ((header & 0x80) !== 0) {
      // Non-run: 0x80 | (count - 1)
      const count = (header & 0x7F) + 1;
      for (let j = 0; j < count; j++) {
        output.push(data[i]);
        i++;
      }
    } else {
      // Run: count = header + 1
      const count = header + 1;
      const value = data[i];
      i++;
      for (let j = 0; j < count; j++) {
        output.push(value);
      }
    }
  }

  return new Uint8Array(output);
}
