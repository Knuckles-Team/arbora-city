/**
 * Async layer loading — layer-based asset loading with progress tracking.
 *
 * Layers load in order: roads → buildings → characters → details.
 * Each layer reports progress independently.
 * Three.js is a peer dependency; imported lazily.
 */
// ---------------------------------------------------------------------------
// Layer definitions
// ---------------------------------------------------------------------------
/** Ordered list of load layers with their descriptions */
const LAYER_ORDER = [
    'roads',
    'buildings',
    'characters',
    'details',
    'water',
    'vegetation',
];
const LAYER_DESCRIPTIONS = {
    roads: 'Road network',
    buildings: 'Buildings',
    characters: 'Characters',
    details: 'Props & decorations',
    water: 'Water & shorelines',
    vegetation: 'Trees & foliage',
};
// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------
/**
 * Create a layer manager for progressive asset loading.
 *
 * The manager loads layers in order, each reporting its progress.
 * Consumers can subscribe via `onProgress`.
 */
export function createLayerManager(onProgress) {
    const state = {
        order: [...LAYER_ORDER],
        layers: new Map(LAYER_ORDER.map(l => [l, 0])),
        current: null,
        onProgress,
        done: false,
        error: null,
        resources: new Map(),
        cleanup: new Map(),
    };
    return { state, _loadLayer };
}
// ---------------------------------------------------------------------------
// Layer loading (simulated — each layer completes incrementally)
// ---------------------------------------------------------------------------
/**
 * Internal: load a single layer by incrementally updating its progress.
 * In production, this would fetch and create actual assets.
 */
function _loadLayer(state, layer, durationMs = 800) {
    return new Promise((resolve, reject) => {
        state.current = layer;
        notify(state);
        const steps = 20;
        let step = 0;
        const interval = durationMs / steps;
        const timer = setInterval(() => {
            step++;
            state.layers.set(layer, Math.min(1, step / steps));
            notify(state);
            if (step >= steps) {
                clearInterval(timer);
                state.layers.set(layer, 1);
                state.current = null;
                notify(state);
                resolve();
            }
        }, interval);
        // Register cleanup
        state.cleanup.set(layer, () => {
            clearInterval(timer);
        });
    });
}
/**
 * Compute overall progress from per-layer progress.
 */
function computeOverall(state) {
    const order = state.order;
    let total = 0;
    for (const layer of order) {
        total += state.layers.get(layer) ?? 0;
    }
    return total / order.length;
}
/**
 * Notify progress callbacks and return the current state snapshot.
 */
function notify(state) {
    const layers = {
        roads: state.layers.get('roads') ?? 0,
        buildings: state.layers.get('buildings') ?? 0,
        characters: state.layers.get('characters') ?? 0,
        details: state.layers.get('details') ?? 0,
        water: state.layers.get('water') ?? 0,
        vegetation: state.layers.get('vegetation') ?? 0,
    };
    const progress = {
        current: state.current,
        layers,
        overall: computeOverall(state),
        done: state.done,
        error: state.error,
    };
    if (state.onProgress)
        state.onProgress(progress);
}
/**
 * Set the progress for a specific layer.
 * Used by asset loaders to report completion.
 */
export function setLayerProgress(layer, progress, state) {
    state.layers.set(layer, Math.max(0, Math.min(1, progress)));
    if (progress >= 1) {
        state.current = null;
    }
    notify(state);
}
/**
 * Get the current progress snapshot.
 */
export function getProgress(state) {
    const layers = {
        roads: state.layers.get('roads') ?? 0,
        buildings: state.layers.get('buildings') ?? 0,
        characters: state.layers.get('characters') ?? 0,
        details: state.layers.get('details') ?? 0,
        water: state.layers.get('water') ?? 0,
        vegetation: state.layers.get('vegetation') ?? 0,
    };
    return {
        current: state.current,
        layers,
        overall: computeOverall(state),
        done: state.done,
        error: state.error,
    };
}
/**
 * Load all layers in order.
 * Returns a promise that resolves when all layers are complete.
 */
export async function loadAll(manager) {
    const { state } = manager;
    state.error = null;
    state.done = false;
    for (const layer of state.order) {
        try {
            await manager._loadLayer(state, layer, 600);
        }
        catch (err) {
            state.error = err instanceof Error ? err.message : 'Layer load failed';
            state.done = true;
            notify(state);
            return;
        }
    }
    state.done = true;
    notify(state);
}
/**
 * Dispose of all layer resources and clean up.
 */
export function dispose(manager) {
    const { state } = manager;
    // Run cleanup functions
    for (const [, fn] of state.cleanup) {
        try {
            fn();
        }
        catch { /* ignore */ }
    }
    state.cleanup.clear();
    state.resources.clear();
    state.layers.clear();
    state.current = null;
    state.done = true;
    state.error = null;
}
//# sourceMappingURL=asyncLayer.js.map