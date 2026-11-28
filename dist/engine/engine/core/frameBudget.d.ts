/**
 * @file frameBudget.ts
 * @description The 120/60 FPS frame budget (CITY-PERF-R008): an
 * auditable monitor that measures average, floor and slow-frame counts
 * against the budget, and the deterministic adaptive quality ladder that
 * preserves the floor — sustained floor breaches drop one quality tier,
 * sustained target attainment promotes one (and releases the override back
 * to the measured selection at the top). The debug view (R028.1) reports
 * the monitor's measured figures, so the budget is auditable, not assumed.
 */
import type { TierName } from '../scene3d/tiers';
/** The extended frame budget: 120 FPS average target, 60 FPS floor. */
export declare const FPS_BUDGET: {
    readonly targetFps: 120;
    readonly floorFps: 60;
};
/** The frame time a 120 FPS average corresponds to. */
export declare const TARGET_FRAME_MS: number;
/** The monitor's evaluation window, in ms. */
export declare const BUDGET_WINDOW_MS = 5000;
/** Consecutive windows a floor breach must hold before the ladder drops a tier. */
export declare const DROP_STREAK = 2;
/** Consecutive windows the target must hold before the ladder promotes a tier. */
export declare const PROMOTE_STREAK = 3;
/** The minimum frames inside a window before the window may be evaluated. */
export declare const MIN_WINDOW_FRAMES = 30;
export interface FrameBudgetReport {
    frames: number;
    windowMs: number;
    avgFps: number;
    /** The worst complete 1-second slice inside the window (frames per second). */
    floorFps: number;
    /** Frames slower than the 120 FPS target frame time. */
    slowFrames: number;
}
/** The report plus the tier the ladder is driving (the auditable view, R065). */
export interface FrameBudgetView extends FrameBudgetReport {
    /** The tier currently applied to the pipeline. */
    tier: TierName;
    /** The ladder's override, or null when the measured selection drives. */
    override: TierName | null;
}
/**
 * The frame-budget monitor: record frame durations, report the measured
 * average, floor and slow-frame count over the trailing window. The floor
 * is the worst complete 1-second slice inside the window — the
 * instantaneous rate that must never dip below 60.
 */
export declare class FrameBudgetMonitor {
    private frames;
    private clock;
    /** Record one ended frame's duration in ms (skips non-finite input). */
    record(ms: number): void;
    /** The report over the trailing window. */
    report(): FrameBudgetReport;
    /** Drop the trailing window. */
    reset(): void;
}
/** The quality ladder's state: the policy tier and its decision streaks. */
export interface QualityLadderState {
    tier: TierName;
    floorStreak: number;
    targetStreak: number;
}
export type QualityLadderChange = 'drop' | 'promote' | 'release' | null;
/** Best to worst — the ladder only moves one step per decision. */
export declare const TIER_LADDER: readonly TierName[];
export declare function initialLadderState(tier: TierName): QualityLadderState;
/**
 * One deterministic step of the adaptive quality ladder (R065): a floor
 * breach sustained across DROP_STREAK windows drops one tier; the target
 * sustained across PROMOTE_STREAK windows promotes one tier, and at the
 * top the override is released back to the measured selection. Both
 * decisions require their own streak, so the ladder never flaps; a floor
 * breach always wins over a promotion in the same step.
 */
export declare function stepQualityLadder(state: QualityLadderState, report: FrameBudgetReport): {
    state: QualityLadderState;
    change: QualityLadderChange;
};
//# sourceMappingURL=frameBudget.d.ts.map