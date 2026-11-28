/**
 * Async layer loading — layer-based asset loading with progress tracking.
 *
 * Layers load in order: roads → buildings → characters → details.
 * Each layer reports progress independently.
 * Three.js is a peer dependency; imported lazily.
 */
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
/**
 * Create a layer manager for progressive asset loading.
 *
 * The manager loads layers in order, each reporting its progress.
 * Consumers can subscribe via `onProgress`.
 */
export declare function createLayerManager(onProgress?: (state: LayerProgress) => void): LayerManager;
/**
 * Internal: load a single layer by incrementally updating its progress.
 * In production, this would fetch and create actual assets.
 */
declare function _loadLayer(state: LayerManagerState, layer: LayerName, durationMs?: number): Promise<void>;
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
export declare function setLayerProgress(layer: LayerName, progress: number, state: LayerManagerState): void;
/**
 * Get the current progress snapshot.
 */
export declare function getProgress(state: LayerManagerState): LayerProgress;
/**
 * Load all layers in order.
 * Returns a promise that resolves when all layers are complete.
 */
export declare function loadAll(manager: LayerManager): Promise<void>;
/**
 * Dispose of all layer resources and clean up.
 */
export declare function dispose(manager: LayerManager): void;
export {};
//# sourceMappingURL=asyncLayer.d.ts.map