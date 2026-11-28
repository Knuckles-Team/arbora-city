/**
 * @file replay.ts
 * @description The recorded-action replay driver (CITY-RUNTIME-R002.2).
 * Operator actions (dispatch, onboard, approvals) are recorded in the sim
 * with in-game timestamps; this driver re-runs them on a fixed schedule
 * (~300 in-game seconds of city life) against a seeded PRNG (R014), so the
 * replayed history is deterministic per seed: the same seed plus the same
 * recorded actions always yields the identical event sequence.
 *
 * Every run starts from a fresh, fully-reset world over the fleet source it
 * is handed (default: the bundled snapshot, R014) — a replay of a LIVE city
 * boots from the served catalog the live city booted from, so the replayed
 * window is the same city, not a stand-in. The driver owns no state of its
 * own and never runs two worlds at once. The event bus is left intact: the caller's subscriptions keep
 * receiving the replayed events, which is what makes the scrubber (R029)
 * show the replayed history in the live feed. A test that wants a clean
 * bus calls `bus.reset()` itself before running.
 */
import { type FleetServer } from './ecosystem';
import { type CityEvent } from './events';
import type { LayoutOverride } from './layoutEdit';
import { type RecordedAction } from './sim';
/** The fixed replay schedule (~300 in-game seconds of city life, R029). */
export declare const REPLAY_DEFAULT_DURATION_GAME_S = 300;
export interface ReplayOptions {
    /** The seed the replayed PRNG is initialised with (default: fixed). */
    seed?: number;
    /** In-game seconds to simulate (default: the ~300 s fixed schedule). */
    durationGameS?: number;
    /** In-game seconds per fixed tick (default: 5). */
    dtGame?: number;
    /** Real seconds per tick (default: dtGame / timeScale at 1×). */
    dtReal?: number;
    /**
     * The fleet source the replayed world boots from (default: the bundled
     * snapshot). The page hands in the source its active mode booted from, so
     * a LIVE city replays its served catalog, never the snapshot (R029).
     */
    fleet?: FleetServer[];
    /**
     * The stored layout override document the live city applied (R032): the
     * replayed world is the same city — moves, roads and styles included — so
     * the replayed window is laid out exactly as the operator left it.
     */
    layout?: LayoutOverride;
}
export interface ReplayResult {
    /** Every event emitted during the replay, in order (with provenance). */
    events: CityEvent[];
    finalAbsGameS: number;
    finalClock: number;
    finalDay: number;
}
/**
 * Replay the recorded operator actions on a fixed schedule, deterministically
 * per seed. The recorded actions are injected at their recorded in-game
 * timestamps; approvals are recorded for the scrubber's timeline while the
 * gate resolution itself is part of the deterministic simulation.
 */
export declare function replayRun(actions: RecordedAction[], opts?: ReplayOptions): ReplayResult;
//# sourceMappingURL=replay.d.ts.map