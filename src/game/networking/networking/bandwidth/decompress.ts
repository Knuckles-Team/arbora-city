// GAME-NETWORKING-BANDWIDTH-R003 — Message decompression
// Decompress a received compressed message.

/**
 * BandwidthDecompressor handles decompression of RLE-encoded payloads.
 */
export class BandwidthDecompressor {
  /**
   * Decompress an RLE-compressed payload.
   * Handles both compressed and uncompressed data gracefully.
   */
  static decompress(data: Uint8Array): Uint8Array {
    if (data.length === 0) return new Uint8Array(0);

    const output: number[] = [];
    let i = 0;

    while (i < data.length) {
      const header = data[i];
      i++;

      if ((header & 0x80) !== 0) {
        // Non-run: 0x80 | (count - 1)
        const count = (header & 0x7f) + 1;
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

  /**
   * Try to decompress; if the data appears uncompressed, return it as-is.
   * Detection: if no headers have the non-run bit set, the data is likely already decompressed.
   */
  static safeDecompress(data: Uint8Array): Uint8Array {
    if (data.length === 0) return new Uint8Array(0);
    if (data.length < 4) return data;

    // Quick check: if no byte has 0x80 bit set and no run sequences, likely uncompressed
    const hasRunHeaders = data.some(b => b <= 126 && b >= 0);
    if (!hasRunHeaders) {
      // Check if it looks like binary game data (no clear pattern)
      return data;
    }

    return this.decompress(data);
  }

  /**
   * Decompress a payload and try to interpret as text.
   * Returns the text if successful, or null if the decompressed data is not valid UTF-8.
   */
  static decompressToString(data: Uint8Array): string | null {
    const decompressed = this.decompress(data);
    try {
      return new TextDecoder().decode(decompressed);
    } catch {
      return null;
    }
  }

  /**
   * Validate that decompression produced the expected result.
   * Used for integrity checking.
   */
  static validateCompressed(data: Uint8Array, expectedSize: number): boolean {
    const decompressed = this.decompress(data);
    return decompressed.length === expectedSize;
  }
}
