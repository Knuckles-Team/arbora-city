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
import { FLEET_SNAPSHOT, fleetToConnectors } from './ecosystem';
import { bus, setReplaying, setTimeSource } from './events';
import { DEFAULT_SEED, mulberry32 } from './prng';
import { applyLayoutEdit, dispatchTask, initSim, onboardConnector, resetSim, setSimRandom, setTrafficSeed, tickSim, world, } from './sim';
/** The fixed replay schedule (~300 in-game seconds of city life, R029). */
export const REPLAY_DEFAULT_DURATION_GAME_S = 300;
/**
 * Replay the recorded operator actions on a fixed schedule, deterministically
 * per seed. The recorded actions are injected at their recorded in-game
 * timestamps; approvals are recorded for the scrubber's timeline while the
 * gate resolution itself is part of the deterministic simulation.
 */
export function replayRun(actions, opts = {}) {
    const seed = opts.seed ?? DEFAULT_SEED;
    const dtGame = opts.dtGame ?? 5;
    const dtReal = opts.dtReal ?? dtGame / world.timeScale;
    const duration = opts.durationGameS ?? REPLAY_DEFAULT_DURATION_GAME_S;
    // A fresh, fully-reset world, seeded PRNG, in-game event clock. The bus
    // (and its subscribers) is deliberately left in place: the replayed
    // events stream into the live feed while the world state is replaced.
    resetSim();
    setSimRandom(mulberry32(seed));
    setTrafficSeed(seed);
    setTimeSource(() => world.clock);
    const events = [];
    const unsub = bus.subscribe((e) => events.push(e));
    // Every event emitted inside the replayed run carries the replay mark, so
    // the feed can label the replayed window (R029). The mark spans the whole
    // run — boot, injected actions and every tick — and is always cleared,
    // even when a boot fails.
    setReplaying(true);
    try {
        initSim(fleetToConnectors(opts.fleet ?? FLEET_SNAPSHOT));
        // The same city the operator sees (R032): the replayed world applies the
        // stored layout document over its derived placement before the first tick.
        if (opts.layout)
            applyLayoutEdit(opts.layout);
        const due = [...actions].sort((a, b) => a.ts - b.ts);
        let ai = 0;
        const target = world.absGameS + duration;
        while (world.absGameS < target) {
            // Inject every recorded action due at or before the current tick.
            while (ai < due.length && due[ai].ts <= world.absGameS) {
                const a = due[ai++];
                if (a.kind === 'dispatch')
                    dispatchTask(a.target);
                else if (a.kind === 'onboard')
                    onboardConnector(a.target ?? '');
            }
            tickSim(dtGame, dtReal);
        }
    }
    finally {
        setReplaying(false);
        unsub();
    }
    return { events, finalAbsGameS: world.absGameS, finalClock: world.clock, finalDay: world.day };
}
//# sourceMappingURL=replay.js.map