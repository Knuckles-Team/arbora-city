// CITY-PERF-R013.2 — Network latency collection

export interface LatencySample {
  roundTripMs: number;
  timestamp: number;
}

/**
 * Measures network latency by sending a ping-like measurement.
 * Uses high-resolution timing for accuracy.
 * <CITY-PERF-R013.2>
 */
export function measureLatency(): Promise<number> {
  // Round-trip time of a small request to the origin is the latency sample.
  return new Promise<number>((resolve) => {
    const startTime = performance.now();
    // Simple fetch — the round-trip time is our latency
    fetch('/')
      .then(() => resolve(performance.now() - startTime))
      .catch(() => resolve(performance.now() - startTime));
  });
}

/**
 * Collects a latency sample with timestamp.
 * <CITY-PERF-R013.2>
 */
export function collectLatency(): Promise<LatencySample> {
  return measureLatency().then((roundTripMs) => ({
    roundTripMs,
    timestamp: Date.now(),
  }));
}

/**
 * Calculates average latency from a set of samples.
 * <CITY-PERF-R013.2>
 */
export function averageLatency(samples: LatencySample[]): number {
  if (samples.length === 0) return 0;
  return Math.round(
    samples.reduce((sum, s) => sum + s.roundTripMs, 0) / samples.length,
  );
}
