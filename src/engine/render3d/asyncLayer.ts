// @ts-nocheck
/**
 * Async layer loading — progressive loading of city layers:
 * roads → buildings → characters → details → interior.
 * Uses type-only imports so Three.js stays a peer dependency.
 */

export interface LayerProgress {
  layer: string;
  /** 0..1 progress for this layer */
  progress: number;
  /** Human-readable label */
  label: string;
  /** Sub-layers with individual progress */
  subLayers?: { name: string; progress: number }[];
}

export interface LayerManager {
  /** Set progress for a layer (and optionally a sub-layer) */
  setProgress(layer: string, progress: number, subLayer?: string): void;
  /** Get current progress for a layer */
  getProgress(): { [layer: string]: number };
  /** Get all progress info */
  getAllProgress(): LayerProgress[];
  /** Check if all layers are loaded */
  isComplete(): boolean;
  /** Reset all layers to initial state */
  reset(): void;
  /** Dispose resources */
  dispose(): void;
}

// ── Layer definitions ─────────────────────────────────────────────────────────

const LAYERS: {
  layer: string;
  label: string;
  order: number;
  subLayers?: string[];
}[] = [
  { layer: 'terrain', label: 'Terrain & ground', order: 0, subLayers: ['ground', 'vegetation'] },
  { layer: 'roads', label: 'Road network', order: 1, subLayers: ['arterials', 'local', 'markings'] },
  { layer: 'water', label: 'Waterways', order: 2 },
  { layer: 'buildings-core', label: 'Core landmarks', order: 3, subLayers: ['arbora', 'medulla', 'meristem', 'overstory', 'tuig', 'axil', 'scion'] },
  { layer: 'buildings-connectors', label: 'Connector buildings', order: 4, subLayers: ['built', 'under-construction'] },
  { layer: 'buildings-residential', label: 'Residential', order: 5 },
  { layer: 'characters', label: 'Characters & agents', order: 6, subLayers: ['ai-agents', 'operators', 'civilians'] },
  { layer: 'vehicles', label: 'Traffic vehicles', order: 7 },
  { layer: 'details', label: 'Street furniture & props', order: 8, subLayers: ['lamps', 'signs', 'benches', 'planters'] },
  { layer: 'interiors', label: 'Interiors (on demand)', order: 9, subLayers: ['police-hq', 'treasury', 'gate', 'dock'] },
];

interface LayerState {
  layer: string;
  label: string;
  progress: number;
  subLayers: { name: string; progress: number }[];
  order: number;
}

// ── Module state ──────────────────────────────────────────────────────────────

const layers: Map<string, LayerState> = new Map();
let initialized = false;

function ensureInitialized(): void {
  if (initialized) return;
  initialized = true;

  for (const def of LAYERS) {
    const subLayers: { name: string; progress: number }[] = [];
    if (def.subLayers) {
      for (const name of def.subLayers) {
        subLayers.push({ name, progress: 0 });
      }
    }

    layers.set(def.layer, {
      layer: def.layer,
      label: def.label,
      progress: 0,
      subLayers,
      order: def.order,
    });
  }
}

/**
 * Create the async layer manager.
 */
export function createLayerManager(): LayerManager {
  ensureInitialized();

  return {
    setProgress(layer: string, progress: number, subLayer?: string): void {
      ensureInitialized();
      const state = layers.get(layer);
      if (!state) return;

      state.progress = Math.max(0, Math.min(1, progress));

      if (subLayer) {
        const sub = state.subLayers.find(s => s.name === subLayer);
        if (sub) {
          sub.progress = Math.max(0, Math.min(1, progress));
          // Update overall layer progress from sub-layers if all present
          if (state.subLayers.length > 0) {
            const avg = state.subLayers.reduce((sum, s) => sum + s.progress, 0) / state.subLayers.length;
            state.progress = Math.max(state.progress, avg);
          }
        }
      }
    },

    getProgress(): { [layer: string]: number } {
      ensureInitialized();
      const result: { [layer: string]: number } = {};
      for (const state of layers.values()) {
        result[state.layer] = state.progress;
      }
      return result;
    },

    getAllProgress(): LayerProgress[] {
      ensureInitialized();
      return [...layers.values()]
        .sort((a, b) => a.order - b.order)
        .map(state => ({
          layer: state.layer,
          progress: state.progress,
          label: state.label,
          subLayers: state.subLayers.length > 0
            ? state.subLayers.map(s => ({ name: s.name, progress: s.progress }))
            : undefined,
        }));
    },

    isComplete(): boolean {
      ensureInitialized();
      for (const state of layers.values()) {
        if (state.progress < 1) return false;
        for (const sub of state.subLayers) {
          if (sub.progress < 1) return false;
        }
      }
      return true;
    },

    reset(): void {
      ensureInitialized();
      for (const state of layers.values()) {
        state.progress = 0;
        for (const sub of state.subLayers) {
          sub.progress = 0;
        }
      }
    },

    dispose(): void {
      layers.clear();
      initialized = false;
    },
  };
}
