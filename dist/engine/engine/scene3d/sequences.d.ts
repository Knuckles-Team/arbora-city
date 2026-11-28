/**
 * @file sequences.ts
 * @description The world's state-change sequences (OVERSTORY-DESIGN-R012.5):
 * a state change is an animated sequence, never a pop. Each declared
 * sequence runs for 1.5–6 s, is interruptible, and has a reduced-motion
 * variant that crossfades instead of playing the full choreography. The
 * library owns the timing and the interruption semantics; the consumer's
 * scene module implements the visual steps through the hooks it hands the
 * runner, so the bar (duration bounds, interrupt, reduced motion) is testable
 * without a renderer.
 */
/** The declared state-change sequences (R012.5). */
export type SequenceId = 'construction' | 'upgrade' | 'degraded' | 'error' | 'demolition';
/**
 * The step hooks a consumer implements: `progress` is 0..1 through the
 * sequence, `phase` is the named stage the sequence is in at that moment.
 * The consumer maps these to its visuals (scaffold height, smoke, sparks,
 * alarm light, rubble).
 */
export interface SequenceHooks {
    /** One step of the sequence at the current progress (0..1) and phase. */
    onStep(progress: number, phase: string): void;
    /** The sequence finished (or was cancelled with the reduced-motion fade). */
    onDone(interrupted: boolean): void;
}
export interface SequenceSpec {
    id: SequenceId;
    /** The full duration in ms; R012.5 bounds every sequence to 1.5–6 s. */
    durationMs: number;
    /** The named phases in order, with the progress (0..1) at which each starts. */
    phases: {
        name: string;
        at: number;
    }[];
}
/**
 * The declared sequences (R012.5). Durations sit in the 1.5–6 s band; the
 * construction sequence is the full choreography the row names (site
 * cleared, foundation, scaffold, floors rise, scaffold removed, lights on)
 * and demolition its inverse.
 */
export declare const SEQUENCES: Record<SequenceId, SequenceSpec>;
/** The reduced-motion crossfade duration (ms) that replaces the full choreography. */
export declare const REDUCED_MOTION_FADE_MS = 400;
export type SequenceState = 'idle' | 'running' | 'done';
/**
 * Run one declared sequence (R012.5): advances on `update`, is interruptible
 * (`cancel` mid-flight, or `play` another sequence which preempts), and
 * under reduced motion plays the short crossfade variant instead of the
 * full choreography — the consumer still gets a start and a done, so the
 * state change reads as a fade, not a pop.
 */
export declare class SequenceRunner {
    private elapsedMs;
    private state;
    private spec;
    private reducedMotion;
    play(id: SequenceId, hooks: SequenceHooks, reducedMotion?: boolean): void;
    private hooks;
    /** The current phase name for the elapsed time, or null when idle. */
    phase(): string | null;
    /** The current progress 0..1, or null when idle. */
    progress(): number | null;
    get running(): boolean;
    /**
     * Advance the sequence. Returns true while the sequence is still running.
     * A reduced-motion sequence crossfades for REDUCED_MOTION_FADE_MS and then
     * reports done — the full choreography is skipped.
     */
    update(dtMs: number): boolean;
    /** Interrupt the running sequence (R012.5: interruptible). */
    cancel(): void;
}
//# sourceMappingURL=sequences.d.ts.map