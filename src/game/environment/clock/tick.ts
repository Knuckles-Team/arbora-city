// GAME-ENVIRONMENT-CLOCK-R001 — Clock tick system

/**
 * Configuration for the in-game clock.
 */
export interface ClockConfig {
  /** Time elapsed per tick in seconds (real seconds). */
  tickInterval: number;
  /** Game time advanced per tick in minutes. */
  timePerTick: number;
  /** Current tick count. */
  tickCount: number;
  /** Whether the clock is running. */
  running: boolean;
}

/**
 * Clock tick controller.
 */
export class ClockTickController {
  private config: ClockConfig;
  private callbacks: Array<() => void> = [];

  constructor(config?: Partial<ClockConfig>) {
    this.config = {
      tickInterval: 1.0,
      timePerTick: 60, // 60 game-minutes per tick
      tickCount: 0,
      running: false,
      ...config,
    };
  }

  /** Advance the clock by one tick. */
  tick(): void {
    if (!this.config.running) return;
    this.config.tickCount += 1;
    this.callbacks.forEach((cb) => cb());
  }

  /** Register a callback to fire on each tick. */
  onTick(cb: () => void): void {
    this.callbacks.push(cb);
  }

  /** Remove a tick callback. */
  offTick(cb: () => void): void {
    this.callbacks = this.callbacks.filter((c) => c !== cb);
  }

  /** Get the current config. */
  getConfig(): ClockConfig {
    return { ...this.config };
  }

  /** Start the clock. */
  start(): void {
    this.config.running = true;
  }

  /** Stop the clock. */
  stop(): void {
    this.config.running = false;
  }

  /** Reset the tick counter. */
  reset(): void {
    this.config.tickCount = 0;
  }

  /** Get the current tick count. */
  getTickCount(): number {
    return this.config.tickCount;
  }
}

let controller: ClockTickController | null = null;

/** Get or create the singleton tick controller. */
export function getClockTickController(config?: Partial<ClockConfig>): ClockTickController {
  if (!controller) {
    controller = new ClockTickController(config);
  }
  return controller;
}
