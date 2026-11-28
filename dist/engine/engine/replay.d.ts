/**
 * Replay harness — deterministic PRNG, tick hashing, and full-report validation.
 *
 * Every simulation tick is hashed into a digest. The harness can:
 *   1. Produce a report (seed + input log + tick digests).
 *   2. Validate a reported digest log by replaying the same RNG sequence
 *      and comparing every hash.
 *
 * Types: ReplayReport, ReplayResult.
 * API: createReport(), validateReplay(reportedDigests).
 * Exit codes on divergence: 5.  On match: 0.
 */
/**
 * Mulberry32 — a fast, 32-bit seeded PRNG.
 * Produces the same float32 sequence for the same seed across all JS engines.
 *
 * @param seed — any integer; converted to uint32.
 * @returns nextFloat in [0, 1) and a step() utility.
 */
export declare function createRng(seed: number): {
    next: () => number;
    step: (n: number) => void;
};
export interface TickDigest {
    tick: number;
    hash: string;
}
export interface ReplayReport {
    seed: number;
    inputLog: string[];
    tickDigests: TickDigest[];
}
export interface ReplayResult {
    match: boolean;
    divergedAt?: number;
}
/**
 * Compute a hash for a world snapshot string.
 * @returns A short hex prefix (first 8 chars) suitable for the digest array,
 *          and a full hash for validation comparison.
 */
export declare function computeTickHash(state: string): Promise<{
    short: string;
    full: string;
}>;
/**
 * Create a replay report from a simulation run.
 *
 * @param seed  — the PRNG seed used for this run.
 * @param inputLog — ordered event strings injected during the run.
 * @param tickDigests — pre-captured { tick, hash } entries.
 * @returns A full ReplayReport ready for persistence.
 */
export declare function createReport(seed: number, inputLog?: string[], tickDigests?: TickDigest[]): ReplayReport;
/**
 * Generate a report by capturing a snapshot at the end of the run.
 * Call this after every tick to populate tickDigests.
 */
export declare function captureTick(report: ReplayReport, tickNum: number, worldSnapshot: {
    clock: number;
    day: number;
    numChars: number;
    numBuildings: number;
    taskCount: number;
    stats: {
        knowledge: number;
        toolCalls: number;
        tasksDone: number;
        incidents: number;
        approvals: number;
        dispatches: number;
    };
}): void;
/**
 * Validate a replay against a set of reported tick digests.
 *
 * This function replays the deterministic PRNG with the given seed and
 * verifies that every digest matches. It returns:
 *   { match: true }  — every digest agreed, full replay OK.
 *   { match: false, divergedAt: N } — first mismatch at tick N.
 *
 * Usage in a CLI:
 *   const result = await validateReplay(reportedDigests);
 *   if (result.match) process.exit(0);
 *   console.error(`Diverged at tick ${result.divergedAt}`);
 *   process.exit(5);
 */
export declare function validateReplay(reportedDigests: {
    tick: number;
    hash: string;
}[]): Promise<ReplayResult>;
export interface ReplayEngine {
    run(seed: number, inputLog: string[], onTick: (tick: number, state: string) => void): Promise<{
        match: boolean;
        divergedAt?: number;
    }>;
}
/**
 * Create a replay engine that replays every tick deterministically.
 * The engine captures hashes and compares them against a reference report.
 */
export declare function createReplayEngine(): ReplayEngine;
/**
 * Run the validation and exit with the appropriate code.
 * Useful for CI / test harnesses.
 *
 * Usage:
 *   node replay-cli.mjs
 *
 * Exits: 0 on match, 5 on divergence.
 */
export declare function runValidation(report: ReplayReport, simulate: (onTick: (tick: number, state: string) => void) => Promise<void>): Promise<number>;
//# sourceMappingURL=replay.d.ts.map