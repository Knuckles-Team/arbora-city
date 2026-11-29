// <GAME-TELEMETRY-PROFILING-R001>
/** Tracks FPS, frame time and memory samples. */
export class PerformanceProfiler {
  private readonly frames: number[] = [];
  private readonly memory: number[] = [];
  private readonly window: number;
  constructor(window = 120) { this.window = window; }
  recordFrame(frameMs: number): void { this.frames.push(frameMs); if (this.frames.length > this.window) this.frames.shift(); }
  recordMemory(bytes: number): void { this.memory.push(bytes); if (this.memory.length > this.window) this.memory.shift(); }
  averageFrameTime(): number { return this.frames.length === 0 ? 0 : this.frames.reduce((a, b) => a + b, 0) / this.frames.length; }
  fps(): number { const t = this.averageFrameTime(); return t === 0 ? 0 : 1000 / t; }
  peakMemory(): number { return this.memory.length === 0 ? 0 : Math.max(...this.memory); }
}
