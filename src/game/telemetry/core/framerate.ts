// GAME-TELEMETRY-CORE-R001 — Framerate collection

/**
 * Collects the current frames per second (FPS) from the render loop.
 * Maintains a rolling window of FPS samples.
 * <GAME-TELEMETRY-CORE-R001>
 */
export function collectFramerate(frameCount: number, elapsedMs: number): number {
  if (elapsedMs === 0) return 0;
  return Math.round((frameCount / elapsedMs) * 1000);
}

/**
 * Collects a single frame's FPS contribution and updates the rolling average.
 * <GAME-TELEMETRY-CORE-R001>
 */
export class FramerateCollector {
  private frames = 0;
  private startTime = performance.now();
  private recent: number[] = [];
  private readonly windowSize = 60;

  /**
   * Updates the collector with a new frame.
   * Returns the current FPS average.
   * <GAME-TELEMETRY-CORE-R001>
   */
  update(): number {
    this.frames++;
    if (this.frames % this.windowSize === 0) {
      this.recent.push(this.getInstantFps());
      if (this.recent.length > this.windowSize) {
        this.recent.shift();
      }
      this.frames = 0;
      this.startTime = performance.now();
    }
    return this.getAverageFps();
  }

  private getInstantFps(): number {
    const now = performance.now();
    const elapsed = now - this.startTime;
    if (elapsed === 0) return 0;
    return Math.round((this.windowSize / elapsed) * 1000);
  }

  private getAverageFps(): number {
    if (this.recent.length === 0) return 0;
    const sum = this.recent.reduce((a, b) => a + b, 0);
    return Math.round(sum / this.recent.length);
  }

  /**
   * Returns the last N FPS samples.
   * <GAME-TELEMETRY-CORE-R001>
   */
  getHistory(): number[] {
    return [...this.recent];
  }
}
