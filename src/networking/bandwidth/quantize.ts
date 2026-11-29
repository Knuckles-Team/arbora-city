// GAME-NETWORKING-BANDWIDTH-R006 — Value quantization
// Quantize floating-point values to reduce message size.

/**
 * ValueQuantizer reduces floating-point precision for network transmission.
 * Maps a float in [min, max] to an integer in [0, maxBits], reducing
 * from 32 bits to the specified bit width.
 */
export class ValueQuantizer {
  /**
   * Quantize a float to the given number of bits within a range.
   * @param value The float value to quantize.
   * @param min The minimum value of the range.
   * @param max The maximum value of the range.
   * @param bits The number of bits to use (2-32).
   * @returns An integer in [0, 2^bits - 1].
   */
  static quantize(value: number, min: number, max: number, bits: number): number {
    const clampedBits = Math.max(1, Math.min(32, Math.floor(bits)));
    const range = max - min;
    if (range === 0) return 0;

    const clampedValue = Math.max(min, Math.min(max, value));
    const ratio = (clampedValue - min) / range;
    const maxValue = (1 << clampedBits) - 1;

    return Math.round(ratio * maxValue);
  }

  /**
   * Dequantize an integer back to a float within the original range.
   */
  static dequantize(quantized: number, min: number, max: number, bits: number): number {
    const range = max - min;
    if (range === 0) return min;

    const maxValue = (1 << bits) - 1;
    const ratio = quantized / maxValue;

    return min + ratio * range;
  }

  /**
   * Quantize a 3D vector. Returns the quantized values.
   */
  static quantizeVector3(
    x: number, y: number, z: number,
    minVal: number, maxVal: number,
    bits: number
  ): [number, number, number] {
    return [
      this.quantize(x, minVal, maxVal, bits),
      this.quantize(y, minVal, maxVal, bits),
      this.quantize(z, minVal, maxVal, bits),
    ];
  }

  /**
   * Dequantize a 3D vector.
   */
  static dequantizeVector3(
    qx: number, qy: number, qz: number,
    minVal: number, maxVal: number,
    bits: number
  ): [number, number, number] {
    return [
      this.dequantize(qx, minVal, maxVal, bits),
      this.dequantize(qy, minVal, maxVal, bits),
      this.dequantize(qz, minVal, maxVal, bits),
    ];
  }

  /**
   * Calculate the bit savings for a single value.
   */
  static bitSavings(bits: number): number {
    return 32 - bits; // 32 bits for a float32, reduced to `bits` bits
  }

  /**
   * Quantize an array of floats using a common range and bit width.
   * Returns the quantized values as an array of integers.
   */
  static quantizeArray(
    values: number[],
    minVal: number,
    maxVal: number,
    bits: number
  ): number[] {
    return values.map(v => this.quantize(v, minVal, maxVal, bits));
  }

  /**
   * Dequantize an array back to floats.
   */
  static dequantizeArray(
    values: number[],
    minVal: number,
    maxVal: number,
    bits: number
  ): number[] {
    return values.map(v => this.dequantize(v, minVal, maxVal, bits));
  }

  /**
   * Serialize quantized values to a compact binary buffer.
   */
  static serializeQuantized(values: number[], bits: number): Uint8Array {
    let totalBits = 0;
    for (const v of values) {
      totalBits += bits;
    }
    const byteSize = Math.ceil(totalBits / 8);
    const buf = new Uint8Array(byteSize);

    let bitOffset = 0;
    for (const v of values) {
      const bitsUsed = bits <= 8 ? 1 : bits <= 16 ? 2 : 4;
      for (let i = 0; i < bitsUsed; i++) {
        const bitIndex = bitOffset + i;
        const byteIndex = Math.floor(bitIndex / 8);
        const bitPos = bitIndex % 8;
        const bitValue = (v >> (i * (bits <= 8 ? 1 : bits <= 16 ? 1 : 8))) & 1;
        buf[byteIndex] |= bitValue << bitPos;
      }
      bitOffset += bits;
    }

    return buf;
  }
}
