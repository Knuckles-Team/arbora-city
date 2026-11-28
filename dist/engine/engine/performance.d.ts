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
    frameTimePercentiles: {
        p50: number;
        p95: number;
        p99: number;
    };
    /** Heap delta in MB (negative = reclaimed). */
    heapDeltaMB: number;
    /** Budget check result. */
    budgetCheck: BudgetCheck;
}
/** Target frame rate (120 FPS on integrated graphics, tier medium). */
export declare const TARGET_FPS = 120;
/** Maximum draw calls at reference camera. */
export declare const MAX_DRAW_CALLS = 300;
/** Target p50 frame time in ms — 1 / 120 fps ≈ 8.33 ms. */
export declare const TARGET_FRAME_TIME_MS: number;
/**
 * A capped ring-buffer of frame times that supports percentile queries.
 * Internal array is sorted on each percentile request for correctness.
 */
declare class TimeHistogram {
    private buf;
    private head;
    private size;
    /** Record a new measurement. Oldest samples are overwritten when full. */
    push(dt: number): void;
    /**
     * Return the value at the given percentile (0–100).
     * E.g. percentile(50) ≈ median.
     */
    percentile(p: number): number;
}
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
/**
 * Initialise the performance monitor. Must be called once after the page
 * starts recording frames.
 */
export declare function init(): PerfMonitor;
/**
 * Record a single frame. Call every animation-frame.
 *
 * @param dt — wall-clock delta between frames in seconds (Math.min 0.1).
 * @param drawCalls — number of draw calls executed this frame.
 * @param frameTimeMs — total frame duration including GPU render time in ms.
 */
export declare function tick(dt: number, drawCalls: number, frameTimeMs: number): void;
/**
 * Return a PerfSnapshot reflecting the latest recorded frame.
 */
export declare function getPerf(): PerfSnapshot;
/**
 * Build the debug HUD object. Cheap to call every frame — used by the HUD
 * overlay to render a small overlay panel.
 */
export declare function getDebugHUD(): DebugHUD;
/**
 * Evaluate all budgets against the current histogram / metrics.
 *
 * Returns { pass: true } when every metric is within its budget.
 */
export declare function checkBudgets(): BudgetCheck;
export {};
//# sourceMappingURL=performance.d.ts.map