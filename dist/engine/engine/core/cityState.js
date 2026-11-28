/**
 * @file cityState.ts
 * @description The city-state system (CITY-WORLD-R047): the browser
 * hydrates characters from Arbora's revisioned city-state snapshot rather
 * than recreating a private world on refresh. Every viewer of one tenant
 * receives the same AI, NPC and human virtual positions, headings, activity
 * state, targets, provenance and layout revision for one snapshot revision.
 *
 * The renderer interpolates between snapshots but never writes AI or NPC
 * state. A verified human may publish only its own virtual avatar heartbeat
 * through the host; the anonymous sandbox reads only its isolated simulated
 * state and cannot publish.
 *
 * When the state capability is unavailable, the city shows the labelled
 * simulated fallback and never presents client-local movement as shared
 * live state.
 */
// spec: CITY-WORLD-R047
import { mulberry32, DEFAULT_SEED } from './prng';
// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------
/**
 * Create a city-state client. The client polls for snapshots through
 * `fetchCityState` (the caller injects a real or test fetch).
 *
 * In LIVE mode the client hydrates from Arbora's city-state API.
 * In SIMULATED mode the client produces a local snapshot from the seed
 * and PRNG, never publishing heartbeats.
 */
export function createCityStateClient(
/** Whether the page is in LIVE (fleet read succeeded) mode. */
liveMode, 
/** A fetch-like function that returns a city-state response. When null,
 *  the client falls back to simulated mode and never publishes. */
fetchState, 
/** Deterministic seed for simulated snapshots. */
seed = DEFAULT_SEED) {
    // Internal state
    let current = liveMode ? null : buildSimulatedSnapshot(seed);
    let disposed = false;
    const handlers = new Map();
    function emit(event, data) {
        for (const h of handlers.get(event) ?? []) {
            try {
                h(data ?? null);
            }
            catch {
                // Handlers must not throw; silently drop errors.
            }
        }
    }
    if (liveMode && fetchState) {
        // In LIVE mode, poll once for the initial snapshot.
        fetchState('/api/apps/city/state', { method: 'GET' })
            .then((snap) => {
            if (disposed)
                return;
            current = snap;
            emit('snapshot-received', snap);
        })
            .catch(() => {
            if (disposed)
                return;
            current = null;
            emit('state-capability-unavailable', null);
            emit('fallback-to-simulated', buildSimulatedSnapshot(seed));
        });
    }
    else if (!liveMode) {
        emit('fallback-to-simulated', current);
    }
    return {
        get current() {
            return current;
        },
        on(event, handler) {
            if (disposed)
                return () => {
                    /* no-op: state is disposed */
                };
            const list = handlers.get(event) ?? [];
            list.push(handler);
            handlers.set(event, list);
            return () => {
                const idx = list.indexOf(handler);
                if (idx >= 0)
                    list.splice(idx, 1);
            };
        },
        async publishHeartbeat(heartbeat) {
            if (disposed)
                return false;
            if (!liveMode || !fetchState) {
                emit('heartbeat-refused', 'anonymous-sandbox-no-write');
                return false;
            }
            try {
                await fetchState('/api/apps/city/state/heartbeat', {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify(heartbeat),
                });
                emit('heartbeat-published', heartbeat);
                return true;
            }
            catch {
                emit('heartbeat-refused', 'heartbeat-publish-failed');
                return false;
            }
        },
        dispose() {
            disposed = true;
            handlers.clear();
            current = null;
        },
    };
}
// ---------------------------------------------------------------------------
// Simulated snapshot builder (deterministic, for SIMULATED mode)
// ---------------------------------------------------------------------------
/**
 * Build a deterministic simulated snapshot from a seed.
 * This is used when the city is in SIMULATED mode (no Arbora connection).
 *
 * The same seed always produces the same entity list — positions, headings,
 * roles, and provenance are all derived from the seed.
 *
 * Exported for testing (R047): test harnesses can verify that two clients
 * with the same seed produce identical snapshots.
 */
export function buildSimulatedSnapshot(seed) {
    const rng = mulberry32(seed);
    const entities = [];
    // Deterministic positions for core landmarks and connector district
    const positions = [
        { x: 0, z: 0, role: 'gateway', kind: 'npc' }, // Arbora gateway
        { x: 0, z: 10, role: 'knowledge', kind: 'npc' }, // Medulla
        { x: -5, z: -5, role: 'agent', kind: 'ai' }, // Meristem
        { x: 5, z: -5, role: 'browser', kind: 'npc' }, // Overstory
        { x: -10, z: 0, role: 'terminal', kind: 'npc' }, // Tuig
        { x: 10, z: 0, role: 'desktop', kind: 'npc' }, // Axil
        { x: 15, z: 5, role: 'contract', kind: 'npc' }, // Scion
        { x: -25, z: -30, role: 'data', kind: 'ai' },
        { x: -35, z: -40, role: 'dev', kind: 'ai' },
        { x: -45, z: -50, role: 'security', kind: 'ai' },
    ];
    const heads = [];
    for (const pos of positions) {
        const heading = rng() * Math.PI * 2;
        const pos3d = {
            x: pos.x + (rng() - 0.5) * 2,
            y: 1.75, // character height
            z: pos.z + (rng() - 0.5) * 2,
            heading,
        };
        heads.push(pos3d);
        entities.push({
            id: `${pos.kind}-${positions.indexOf(pos)}`,
            kind: pos.kind,
            role: pos.role,
            position: pos3d,
            activity: rng() > 0.5 ? 'working' : 'idle',
            provenance: pos.kind === 'ai' ? 'overstory-city-r005:ai-agent' : 'overstory-city-r005:npc-operator',
            revision: 1,
        });
    }
    return {
        revision: 1,
        clock: 32400, // 09:00 boot time
        layoutRevision: 1,
        entities: Object.freeze(entities),
        live: false,
    };
}
//# sourceMappingURL=cityState.js.map