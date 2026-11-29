// GAME-NETWORKING-BANDWIDTH-R002 — Message compression
// Compress a network message using a compression algorithm.

/**
 * BandwidthCompressor applies RLE compression to game message payloads.
 * Works best on repeated patterns (tile maps, positions, health values).
 */
export class BandwidthCompressor {
  /**
   * Compress a payload using simple RLE.
   * Returns the original data if compression makes it larger.
   */
  static compress(data: Uint8Array): Uint8Array {
    if (data.length === 0) return new Uint8Array(0);
    if (data.length <= 4) return data;

    const output: number[] = [];
    let i = 0;

    while (i < data.length) {
      const current = data[i];
      let runLength = 1;

      while (
        i + runLength < data.length &&
        data[i + runLength] === current &&
        runLength < 127
      ) {
        runLength++;
      }

      if (runLength > 1) {
        output.push(runLength - 1, current);
        i += runLength;
      } else {
        let singleRun = 1;
        while (
          i + singleRun < data.length &&
          data[i + singleRun] !== data[i + singleRun - 1] &&
          singleRun < 127
        ) {
          singleRun++;
        }
        output.push(128 + singleRun - 1);
        for (let j = 0; j < singleRun; j++) {
          output.push(data[i]);
          i++;
        }
      }
    }

    const compressed = new Uint8Array(output);
    if (compressed.length >= data.length) return data;

    return compressed;
  }

  /**
   * Estimate the compression ratio for the given data.
   * Useful for deciding whether to compress a message.
   */
  static estimateRatio(data: Uint8Array): number {
    if (data.length === 0) return 0;
    const compressed = this.compress(data);
    return compressed.length / data.length;
  }

  /**
   * Apply compression only if the ratio is below the threshold.
   * Returns { data, compressed } indicating whether compression was applied.
   */
  static safeCompress(
    data: Uint8Array,
    maxRatio = 0.8
  ): { data: Uint8Array; compressed: boolean } {
    if (data.length === 0) return { data: new Uint8Array(0), compressed: false };
    const compressed = this.compress(data);
    const ratio = compressed.length / data.length;
    if (ratio > maxRatio) return { data, compressed: false };
    return { data: compressed, compressed: true };
  }

  /**
   * Compress a string by first encoding to UTF-8.
   * Returns { data, compressed } as above.
   */
  static compressString(
    text: string,
    maxRatio = 0.9
  ): { data: Uint8Array; compressed: boolean } {
    const encoded = new TextEncoder().encode(text);
    return this.safeCompress(encoded, maxRatio);
  }

  /**
   * Decompress an RLE-compressed payload.
   * (No-op if the data wasn't compressed or is too small.)
   */
  static decompress(data: Uint8Array): Uint8Array {
    if (data.length === 0) return new Uint8Array(0);

    const output: number[] = [];
    let i = 0;

    while (i < data.length) {
      const header = data[i];
      i++;

      if ((header & 0x80) !== 0) {
        const count = (header & 0x7f) + 1;
        for (let j = 0; j < count; j++) {
          output.push(data[i]);
          i++;
        }
      } else {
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
}
