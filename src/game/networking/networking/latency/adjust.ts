// <SPEC-GAME-NETWORKING-LATENCY-R008>

/**
 * Prediction window adjuster — adjusts the client prediction window
 * size based on measured latency, keeping prediction reasonable.
 */
export class PredictionAdjuster {
  private config: {
    minPredictionMs: number;
    maxPredictionMs: number;
    defaultPredictionMs: number;
  };

  constructor(
    config: {
      minPredictionMs?: number;
      maxPredictionMs?: number;
      defaultPredictionMs?: number;
    } = {},
  ) {
    this.config = {
      minPredictionMs: config.minPredictionMs ?? 16,
      maxPredictionMs: config.maxPredictionMs ?? 200,
      defaultPredictionMs: config.defaultPredictionMs ?? 60,
    };
  }

  /**
   * Adjust the prediction window based on current average latency.
   * Uses a moving average to smooth out jitter.
   *
   * The prediction window should be at least 2x the average RTT
   * to be effective, but not exceed the maximum.
   */
  adjust(averageLatencyMs: number): number {
    if (averageLatencyMs < 0) averageLatencyMs = 0;

    let window = averageLatencyMs * 2;

    // Clamp to configured bounds
    window = Math.max(this.config.minPredictionMs, window);
    window = Math.min(this.config.maxPredictionMs, window);

    return Math.round(window);
  }

  /**
   * Get the prediction window for a given latency measurement.
   * Falls back to default if latency is not yet measured.
   */
  getPredictionWindow(averageLatencyMs: number): number {
    if (averageLatencyMs <= 0) {
      return this.config.defaultPredictionMs;
    }
    return this.adjust(averageLatencyMs);
  }
}
