/**
 * Async layer loading — layer-based asset loading with progress tracking.
 *
 * Layers load in order: roads → buildings → characters → details.
 * Each layer reports progress independently.
 * Three.js is a peer dependency; imported lazily.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type LayerName = 'roads' | 'buildings' | 'characters' | 'details' | 'water' | 'vegetation';

export interface LayerProgress {
  /** Current layer being loaded */
  current: LayerName | null;
  /** Per-layer progress 0..1 */
  layers: Record<LayerName, number>;
  /** Overall progress 0..1 */
  overall: number;
  /** Whether loading is complete */
  done: boolean;
  /** Error message if loading failed */
  error: string | null;
}

export interface LayerManagerState {
  /** Ordered list of layers */
  order: LayerName[];
  /** Per-layer progress */
  layers: Map<LayerName, number>;
  /** Current active layer */
  current: LayerName | null;
  /** Callback for progress updates */
  onProgress?: (state: LayerProgress) => void;
  /** Loading status */
  done: boolean;
  /** Error state */
  error: string | null;
  /** Three.js resources owned by each layer */
  resources: Map<LayerName, unknown[]>;
  /** Cleanup functions per layer */
  cleanup: Map<LayerName, () => void>;
}

// ---------------------------------------------------------------------------
// Layer definitions
// ---------------------------------------------------------------------------

/** Ordered list of load layers with their descriptions */
const LAYER_ORDER: LayerName[] = [
  'roads',
  'buildings',
  'characters',
  'details',
  'water',
  'vegetation',
];

const LAYER_DESCRIPTIONS: Record<LayerName, string> = {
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
export function createLayerManager(
  onProgress?: (state: LayerProgress) => void,
): LayerManager {
  const state: LayerManagerState = {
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
function _loadLayer(
  state: LayerManagerState,
  layer: LayerName,
  durationMs: number = 800,
): Promise<void> {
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
function computeOverall(state: LayerManagerState): number {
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
function notify(state: LayerManagerState): void {
  const layers: Record<LayerName, number> = {
    roads: state.layers.get('roads') ?? 0,
    buildings: state.layers.get('buildings') ?? 0,
    characters: state.layers.get('characters') ?? 0,
    details: state.layers.get('details') ?? 0,
    water: state.layers.get('water') ?? 0,
    vegetation: state.layers.get('vegetation') ?? 0,
  };

  const progress: LayerProgress = {
    current: state.current,
    layers,
    overall: computeOverall(state),
    done: state.done,
    error: state.error,
  };

  if (state.onProgress) state.onProgress(progress);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface LayerManager {
  /** Internal state (for access by other modules) */
  state: LayerManagerState;
  /** Internal load function */
  _loadLayer: typeof _loadLayer;
}

/**
 * Set the progress for a specific layer.
 * Used by asset loaders to report completion.
 */
export function setLayerProgress(layer: LayerName, progress: number, state: LayerManagerState): void {
  state.layers.set(layer, Math.max(0, Math.min(1, progress)));
  if (progress >= 1) {
    state.current = null;
  }
  notify(state);
}

/**
 * Get the current progress snapshot.
 */
export function getProgress(state: LayerManagerState): LayerProgress {
  const layers: Record<LayerName, number> = {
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
export async function loadAll(manager: LayerManager): Promise<void> {
  const { state } = manager;
  state.error = null;
  state.done = false;

  for (const layer of state.order) {
    try {
      await manager._loadLayer(state, layer, 600);
    } catch (err) {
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
export function dispose(manager: LayerManager): void {
  const { state } = manager;

  // Run cleanup functions
  for (const [, fn] of state.cleanup) {
    try { fn(); } catch { /* ignore */ }
  }
  state.cleanup.clear();
  state.resources.clear();
  state.layers.clear();
  state.current = null;
  state.done = true;
  state.error = null;
}
