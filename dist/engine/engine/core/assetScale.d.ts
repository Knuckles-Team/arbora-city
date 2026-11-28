/**
 * @file assetScale.ts
 * @description Dynamic asset scale-out through provenance tracking
 * (CITY-KIT-R008): when the catalog lacks an asset the city needs,
 * this module provisions it on-demand — creating a provisioning ticket
 * (pending), then recording its provenance once Blender generates or an
 * external search discovers it, and finally admitting it into the catalog.
 * The provenance chain (source → create → admit) is preserved for every
 * dynamically-added asset so the R063 load-layer gate can audit it.
 *
 * Types are imported from types.ts and re-exported for convenience.
 */
import * as THREE from 'three';
import type { ExemptPrimitive } from './provenance';
import type { AssetCheck, AssetDescription, AssetProvenance, AssetProvenanceChain, ScaleStats } from './types';
export type { AssetCheck, AssetDescription, AssetProvenance, AssetProvenanceChain, ScaleStats, AssetScaleManager, } from './types';
/**
 * Create the asset scale manager handle.  The manager is stateless — every
 * function is bound to the module-level state so tests can clear it.
 */
export declare function createAssetScaleManager(): {
    /**
     * Request a new asset via the provenance pipeline.  If the asset
     * already exists in the catalog the provenance record is returned
     * immediately; otherwise a pending provisioning ticket is created and
     * the caller may probe until `completedAt` is set.
     *
     * When Arbora is connected, `requestAsset` may trigger
     * `blender_generate_3d` or `blender_search_assets` (Poly Haven) and the
     * result is admitted into the catalog automatically.
     */
    requestAsset(desc: AssetDescription): AssetProvenance;
    /**
     * Check whether one asset is available (catalog or pending) without
     * creating a new ticket.
     */
    checkAssetAvailability(id: string): AssetCheck;
    /**
     * Get the full provenance chain for one asset.  Returns a chain with
     * a single entry for the current ticket (in this implementation,
     * historical chains are not yet accumulated, but the type supports
     * multiple entries).
     */
    getProvenanceChain(assetId: string): AssetProvenanceChain;
    /**
     * Return provisioning statistics.
     */
    getScaleStats(): ScaleStats;
};
/**
 * Complete a provisioning ticket — called by the provisioning pipeline
 * (Blender generate, asset search, or manual admission).  The provenance
 * record is updated and, if the asset is a kit asset, the provenance tag
 * can be applied to a THREE object.
 */
export declare function completeProvisioning(id: string, digest: string, sourcePath: string): boolean;
/**
 * Fail a provisioning ticket — called when Blender generation or asset
 * search fails so the caller can retry.
 */
export declare function failProvisioning(id: string, error: string): boolean;
/**
 * Admit an exempt primitive into the city scene.  The exempt primitive
 * path is admitted alongside the kit (R063 gate is extended by R024).
 */
export declare function admitExemptPrimitive(object: THREE.Object3D, kind: ExemptPrimitive): void;
/**
 * Tag a placed instance of a dynamically-provisioned asset (same as the
 * catalog placement tag but available here for convenience).
 */
export declare function tagDynamicPlacement(root: THREE.Object3D, familyId: string, sourceStage: string): void;
/**
 * Test seam: clear all provisioning state.  Exposed so tests isolate
 * themselves from prior runs.
 */
export declare function clearAssetScale(): void;
/**
 * Test seam: override the catalog size so stats report a known value
 * without depending on catalog.json on disk.
 */
export declare function setCatalogSize(size: number): void;
/**
 * Test seam: inject a custom id generator for deterministic ids.
 * (Currently a no-op — the id generator is module-scoped and not
 * replaceable.  The seam is reserved for future use.)
 */
export declare function setIdGenerator(_fn: (desc: AssetDescription) => string): void;
/**
 * Test seam: expose the internal provisioning map so tests can inspect
 * it without going through the manager handle.
 */
export declare function _getInternalProvisioning(): Map<string, AssetProvenance>;
//# sourceMappingURL=assetScale.d.ts.map