// <SPEC-GAME-NETWORKING-VOICE-R010>

/**
 * Echo cancellation — reduces audio feedback when a player's
 * output audio is being picked up by their microphone.
 * Uses a simple adaptive filter approach.
 */
export class EchoCanceller {
  /** Delay buffer for the reference (played audio) signal. */
  private delayBuffer: Float32Array;
  /** Current delay position. */
  private delayPos = 0;
  /** Echo path estimate (simple FIR filter). */
  private echoFilter: Float32Array;
  /** Filter tap count. */
  private readonly tapCount: number;
  /** Adaptive step size. */
  private readonly stepSize: number;
  /** Current position in the circular buffer. */
  private pos = 0;

  constructor(options: { tapCount?: number; stepSize?: number } = {}) {
    this.tapCount = options.tapCount ?? 64;
    this.stepSize = options.stepSize ?? 0.001;
    this.delayBuffer = new Float32Array(this.tapCount);
    this.echoFilter = new Float32Array(this.tapCount);
  }

  /**
   * Process a single audio sample.
   * @param input — The raw microphone input (includes echo).
   * @param reference — The played audio that might be echoing.
   * @returns The cleaned audio sample.
   */
  process(input: number, reference: number): number {
    // Update delay buffer with reference signal
    this.delayBuffer[this.delayPos] = reference;
    this.delayPos = (this.delayPos + 1) % this.delayBuffer.length;

    // Estimate echo from the delay buffer using the filter
    let estimatedEcho = 0;
    for (let i = 0; i < this.tapCount; i++) {
      const idx = (this.delayPos + i) % this.delayBuffer.length;
      estimatedEcho += this.delayBuffer[idx] * this.echoFilter[i];
    }

    // Subtract estimated echo from input
    const cleaned = input - estimatedEcho;

    // Adapt the filter using the filtered signal (NLMS-like)
    let filterNorm = 0;
    for (let i = 0; i < this.tapCount; i++) {
      const idx = (this.delayPos + i) % this.delayBuffer.length;
      filterNorm += this.delayBuffer[idx] * this.delayBuffer[idx];
    }

    if (filterNorm > 0.00001) {
      const gain = this.stepSize * cleaned / (filterNorm + 0.00001);
      for (let i = 0; i < this.tapCount; i++) {
        const idx = (this.delayPos + i) % this.delayBuffer.length;
        this.echoFilter[i] += gain * this.delayBuffer[idx];
      }
    }

    // Store cleaned input in delay buffer for next iteration
    this.delayBuffer[this.delayPos] = cleaned;
    this.pos = (this.pos + 1) % this.delayBuffer.length;

    return cleaned;
  }

  /** Reset the filter state. */
  reset(): void {
    this.delayBuffer.fill(0);
    this.echoFilter.fill(0);
    this.delayPos = 0;
    this.pos = 0;
  }
}
