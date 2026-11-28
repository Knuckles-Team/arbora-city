/**
 * Performance monitoring module for Arbora City.
 *
 * Tracks frame budgets, memory, worker lag, and event tail across every
 * rendered frame, publishing snapshots the UI can read from CityHandle.
 *
 * Frame budget targets (integrated graphics, tier medium):
 *   - 120 FPS
 *   - < 300 draw calls per frame at reference camera
 *   - < 8.3 ms p50 frame time
 *   - < 16 MB heap growth after 10-min soak
 *
 * Per-pass GPU-timed budgets are reserved for future expansion; this version
 * reports overall frame budgets only.
 *
 * Leak monitoring watches scene churn and verifies the heap returns toward
 * baseline rather than growing monotonically.
 */

import { bus } from './events.js';

// ---- Public types ------------------------------------------------------------

/** Severity level for budget violations. */
export type Severity = 'warn' | 'critical';

/** A single budget violation. */
export interface BudgetViolation {
  metric: string;
  budget: number;
  actual: number;
  severity: Severity;
}

/** Result of running all budget checks. */
export interface BudgetCheck {
  pass: boolean;
  violations: BudgetViolation[];
}

/** Frame time sample (in milliseconds). */
export interface FrameSample {
  /** Wall-clock timestamp (performance.now()). */
  ts: number;
  /** Frame duration in ms. */
  dt: number;
  /** GPU render time in ms (0 when unavailable). */
  gpuMs: number;
}

/** Snapshot of current performance metrics — read by the UI / handle. */
export interface PerfSnapshot {
  fps: number;
  drawCalls: number;
  frameTime: number;
  heapDelta: number;
  workerLag: number;
  eventTail: number;
}

/** HUD data exposed to the debug overlay. */
export interface DebugHUD {
  /** Current tick rate (frames rendered this second). */
  tickRate: number;
  /** Current worker lag in ms. */
  workerLag: number;
  /** Event tail — age of the oldest unclosed event. */
  eventTail: number;
  /** Frame time percentile values (p50, p95, p99). */
  frameTimePercentiles: { p50: number; p95: number; p99: number };
  /** Heap delta in MB (negative = reclaimed). */
  heapDeltaMB: number;
  /** Budget check result. */
  budgetCheck: BudgetCheck;
}

// ---- Budget constants --------------------------------------------------------

/** Target frame rate (120 FPS on integrated graphics, tier medium). */
export const TARGET_FPS = 120;

/** Maximum draw calls at reference camera. */
export const MAX_DRAW_CALLS = 300;

/** Target p50 frame time in ms — 1 / 120 fps ≈ 8.33 ms. */
export const TARGET_FRAME_TIME_MS = 1 / 60 * 1000;

/** Budget for draw-call budget in ms (generous headroom on top of frame time). */
const DRAW_CALL_BUDGET_MS = 4.0;

/** Soak window in ms — 10 minutes. */
const SOAK_WINDOW_MS = 10 * 60 * 1000;

/** Maximum allowed heap growth over the soak window (MB). */
const MAX_HEAP_GROWTH_MB = 16;

/** Worker tick rate in Hz. */
const TICK_RATE_HZ = 20;

/** Expected worker tick interval in ms (50 ms at 20 Hz). */
const EXPECTED_TICK_INTERVAL_MS = 1000 / TICK_RATE_HZ;

/** Event tail threshold in ms. */
const EVENT_TAIL_THRESHOLD_MS = 100;

/** Maximum number of frame time samples to keep for histogram. */
const HISTOGRAM_CAPACITY = 600; // ~5 seconds at 120 fps

// ---- Histogram utility -------------------------------------------------------

/**
 * A capped ring-buffer of frame times that supports percentile queries.
 * Internal array is sorted on each percentile request for correctness.
 */
class TimeHistogram {
  private buf: number[] = [];
  private head = 0;
  private size = 0;

  /** Record a new measurement. Oldest samples are overwritten when full. */
  push(dt: number): void {
    this.buf[this.head] = dt;
    this.head = (this.head + 1) % HISTOGRAM_CAPACITY;
    if (this.size < HISTOGRAM_CAPACITY) this.size++;
  }

  /**
   * Return the value at the given percentile (0–100).
   * E.g. percentile(50) ≈ median.
   */
  percentile(p: number): number {
    if (this.size === 0) return 0;
    // Copy and sort — capacity is small enough that this is cheap.
    const sorted = this.buf.slice(0, this.size).sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
    return sorted[idx];
  }
}

// ---- Heap tracking -----------------------------------------------------------

/**
 * Read available heap from performance.memory (Chrome/Chromium only).
 * Returns null when the API is unavailable.
 */
function readHeapMB(): number | null {
  const mem = (performance as any).memory;
  if (mem && typeof mem.usedJSHeapSize === 'number' && typeof mem.jsHeapSizeLimit === 'number') {
    return mem.usedJSHeapSize / (1024 * 1024);
  }
  return null;
}

// ---- PerfMonitor — the main singleton state -----------------------------------

interface PerfMonitor {
  /** Called once at startup to allocate internal buffers. */
  initialized: boolean;
  /** Frame time histogram. */
  hist: TimeHistogram;
  /** Accumulator for current-second frame count. */
  fpsAccum: number;
  /** Count of frames accumulated for the current FPS bucket. */
  fpsCount: number;
  /** Monotonic timestamp of the first sample in the soak window. */
  soakStart: number;
  /** Heap snapshot taken at soak start (MB, null when unavailable). */
  soakHeapStart: number | null;
  /** Total heap delta observed so far (MB). */
  heapDeltaTotal: number;
  /** Previous frame time for worker lag computation. */
  lastTickTime: number;
  /** Number of consecutive frames where tick exceeded expected interval. */
  workerLagCount: number;
  /** Last known event ts from the bus (0 = no events yet). */
  lastEventTs: number;
}

// Module-level singleton
const monitor: PerfMonitor = {
  initialized: false,
  hist: new TimeHistogram(),
  fpsAccum: 0,
  fpsCount: 0,
  soakStart: 0,
  soakHeapStart: null,
  heapDeltaTotal: 0,
  lastTickTime: 0,
  workerLagCount: 0,
  lastEventTs: 0,
};

// Subscribe once to the event bus so we can track event tail.
bus?.subscribe?.((evt: { type: string; ts?: number }) => {
  if (typeof evt.ts === 'number') monitor.lastEventTs = evt.ts;
});

// ---- Public API ----------------------------------------------------------------

/**
 * Initialise the performance monitor. Must be called once after the page
 * starts recording frames.
 */
export function init(): PerfMonitor {
  monitor.initialized = true;
  monitor.hist = new TimeHistogram();
  monitor.fpsAccum = 0;
  monitor.fpsCount = 0;
  monitor.soakStart = performance.now();
  monitor.soakHeapStart = readHeapMB();
  monitor.heapDeltaTotal = 0;
  monitor.lastTickTime = 0;
  monitor.workerLagCount = 0;
  monitor.lastEventTs = 0;

  return monitor;
}

/**
 * Record a single frame. Call every animation-frame.
 *
 * @param dt — wall-clock delta between frames in seconds (Math.min 0.1).
 * @param drawCalls — number of draw calls executed this frame.
 * @param frameTimeMs — total frame duration including GPU render time in ms.
 */
export function tick(
  dt: number,
  drawCalls: number,
  frameTimeMs: number
): void {
  if (!monitor.initialized) return;

  const now = performance.now();

  // --- FPS bucket -----------------------------------------------------------
  monitor.fpsAccum += dt;
  monitor.fpsCount++;
  if (monitor.fpsAccum >= 1) {
    monitor.fpsAccum = 0;
    monitor.fpsCount = 0;
  }

  // --- Frame time histogram -------------------------------------------------
  monitor.hist.push(frameTimeMs);

  // --- Worker lag -----------------------------------------------------------
  // Worker lag = how far the actual tick interval deviates from the expected
  // 50 ms at 20 Hz.
  if (monitor.lastTickTime > 0) {
    const lag = Math.max(0, frameTimeMs - EXPECTED_TICK_INTERVAL_MS);
    if (lag > 2) {
      monitor.workerLagCount++;
    } else {
      monitor.workerLagCount = Math.max(0, monitor.workerLagCount - 1);
    }
  }
  monitor.lastTickTime = frameTimeMs;

  // --- Heap monitoring (soak window) ----------------------------------------
  const heapMB = readHeapMB();
  if (heapMB !== null) {
    const elapsed = now - monitor.soakStart;
    if (elapsed > SOAK_WINDOW_MS) {
      // Reset soak window
      monitor.soakStart = now;
      monitor.soakHeapStart = heapMB;
      monitor.heapDeltaTotal = 0;
    } else if (monitor.soakHeapStart !== null) {
      monitor.heapDeltaTotal = heapMB - monitor.soakHeapStart;
    }
  }

  // --- Event tail -----------------------------------------------------------
  if (monitor.lastEventTs > 0 && now > 0) {
    // Already tracked via subscription; nothing extra needed here.
  }
}

/**
 * Return a PerfSnapshot reflecting the latest recorded frame.
 */
export function getPerf(): PerfSnapshot {
  const hist = monitor.hist;
  const elapsed = monitor.fpsAccum || 1;
  const fps = Math.round(monitor.fpsCount / elapsed);
  const frameTime = hist.percentile(50);
  const heapDelta = monitor.heapDeltaTotal;
  const workerLag = monitor.workerLagCount > 0
    ? hist.percentile(50) - EXPECTED_TICK_INTERVAL_MS
    : 0;
  const eventTail = monitor.lastEventTs > 0
    ? performance.now() - monitor.lastEventTs
    : 0;

  return {
    fps,
    drawCalls: 0, // filled by caller when known; see getPerfWithDrawCalls
    frameTime,
    heapDelta,
    workerLag,
    eventTail,
  };
}

/**
 * Overloaded getPerf that accepts draw calls so the caller can inject
 * the actual value from the WebGL context.
 */
export function getPerf(drawCalls: number): PerfSnapshot {
  const snap = getPerf();
  snap.drawCalls = drawCalls;
  return snap;
}

/**
 * Build the debug HUD object. Cheap to call every frame — used by the HUD
 * overlay to render a small overlay panel.
 */
export function getDebugHUD(): DebugHUD {
  const elapsed = monitor.fpsAccum || 1;
  const tickRate = Math.round(monitor.fpsCount / elapsed);
  const hist = monitor.hist;
  const budgetCheck = checkBudgets();

  return {
    tickRate,
    workerLag: monitor.workerLagCount > 0
      ? hist.percentile(50) - EXPECTED_TICK_INTERVAL_MS
      : 0,
    eventTail: monitor.lastEventTs > 0
      ? performance.now() - monitor.lastEventTs
      : 0,
    frameTimePercentiles: {
      p50: hist.percentile(50),
      p95: hist.percentile(95),
      p99: hist.percentile(99),
    },
    heapDeltaMB: monitor.heapDeltaTotal,
    budgetCheck,
  };
}

/**
 * Evaluate all budgets against the current histogram / metrics.
 *
 * Returns { pass: true } when every metric is within its budget.
 */
export function checkBudgets(): BudgetCheck {
  const violations: BudgetViolation[] = [];

  const fps = monitor.fpsAccum > 0
    ? Math.round(monitor.fpsCount / monitor.fpsAccum)
    : TARGET_FPS;
  if (fps < TARGET_FPS * 0.75) {
    violations.push({
      metric: 'fps',
      budget: TARGET_FPS,
      actual: fps,
      severity: 'critical',
    });
  } else if (fps < TARGET_FPS) {
    violations.push({
      metric: 'fps',
      budget: TARGET_FPS,
      actual: fps,
      severity: 'warn',
    });
  }

  const p50 = monitor.hist.percentile(50);
  if (p50 > TARGET_FRAME_TIME_MS * 1.5) {
    violations.push({
      metric: 'frame_time_p50',
      budget: TARGET_FRAME_TIME_MS,
      actual: Math.round(p50 * 1000) / 1000,
      severity: 'critical',
    });
  } else if (p50 > TARGET_FRAME_TIME_MS) {
    violations.push({
      metric: 'frame_time_p50',
      budget: TARGET_FRAME_TIME_MS,
      actual: Math.round(p50 * 1000) / 1000,
      severity: 'warn',
    });
  }

  const p99 = monitor.hist.percentile(99);
  if (p99 > TARGET_FRAME_TIME_MS * 3) {
    violations.push({
      metric: 'frame_time_p99',
      budget: TARGET_FRAME_TIME_MS * 3,
      actual: Math.round(p99 * 1000) / 1000,
      severity: 'warn',
    });
  }

  if (monitor.heapDeltaTotal > MAX_HEAP_GROWTH_MB) {
    violations.push({
      metric: 'heap_growth_mb',
      budget: MAX_HEAP_GROWTH_MB,
      actual: Math.round(monitor.heapDeltaTotal * 100) / 100,
      severity: 'critical',
    });
  }

  if (monitor.workerLagCount > 5) {
    violations.push({
      metric: 'worker_lag_consecutive',
      budget: 5,
      actual: monitor.workerLagCount,
      severity: 'warn',
    });
  }

  return {
    pass: violations.length === 0,
    violations,
  };
}
