/**
 * @file provenance.ts
 * @description Asset provenance registry (CITY-KIT-R007). The load
 * layer serves only the pinned, catalogued kit plus two declared non-kit
 * pins; this registry is what the runtime records on top of that gate —
 * every placed model carries its catalog family id, instance count and
 * source stage, and the scene audit rejects any visible mesh that is
 * neither a catalog family nor one of the small, explicit set of exempt
 * primitives (terrain, sky, character rig). The catalog renderer (R067)
 * tags its placements here; until then the manifest surfaces exactly what
 * the live scene is and is not made of.
 *
 * CITY-KIT-R008 (asset scale-out through provenance): dynamically
 * added assets are admitted through the same provenance tag system — a
 * dynamic asset carries a catalog family id once its provenance chain is
 * complete, and the audit treats it identically to a kit family.
 */
import * as THREE from 'three';
/**
 * The only non-kit pins the city may load (R063): the shared character rig
 * and the marker cube. Every other load is a kit family from the catalog.
 * The lock pins exactly these two plus the kit, and the catalog covers the
 * kit file-for-file, so the gate below closes the set the load layer may
 * serve.
 */
export declare const EXEMPT_NONKIT_PINS: readonly string[];
/** True when a pinned path is a kit family (the catalog covers exactly the kit GLBs on disk). */
export declare function isKitAssetPath(path: string): boolean;
/** The load-layer gate (R063): kit families only, plus the exempt pins. */
export declare function allowedAssetPath(path: string): boolean;
/** A primitive the scene may carry without a catalog family. */
export type ExemptPrimitive = 'terrain' | 'sky' | 'water-surface' | 'character-rig' | 'construction-placeholder';
/** The provenance tag a placed model carries on its object (or an ancestor). */
export interface ProvenanceTag {
    familyId?: string;
    sourceStage?: string;
    exempt?: ExemptPrimitive;
}
/** The live family record: what the scene is made of. */
export interface ProvenanceRecord {
    familyId: string;
    sourceStage: string;
    instances: number;
}
/** Tag an object (and, by inheritance, its descendants) as one placed instance of a catalog family. */
export declare function tagPlacement(root: THREE.Object3D, familyId: string, sourceStage: string): void;
/**
 * Retire one placed instance: the instance count drops by one (the record
 * vanishes at zero), so the manifest counts only what the scene still
 * carries. The tag itself stays on the (removed) object — the scene audit
 * only ever sees live meshes.
 */
export declare function retirePlacement(root: THREE.Object3D): void;
/** Tag an object as an exempt primitive (terrain, sky, water, rig, placeholder). */
export declare function tagExempt(root: THREE.Object3D, kind: ExemptPrimitive): void;
/** The asset-provenance manifest: every live family with its instance count. */
export declare function provenanceManifest(): ProvenanceRecord[];
/** The tag a mesh is audited under: its own, or the nearest tagged ancestor's. */
export declare function provenanceOf(object: THREE.Object3D): ProvenanceTag | undefined;
/** One mesh the audit could not place. */
export interface SceneAuditIssue {
    id: string;
    path: string;
}
/**
 * The provenance audit of a rendered scene (R063): every visible mesh must
 * carry a catalog family id or an explicit exempt declaration; anything
 * else — in particular launch-era generated geometry — is reported.
 */
export declare function auditScene(scene: THREE.Object3D): {
    clean: boolean;
    issues: SceneAuditIssue[];
};
/** Test seam. */
export declare function clearProvenance(): void;
/**
 * Record a dynamically-added asset as a known family (R024).  Called
 * when the provisioning pipeline completes and the asset is admitted
 * into the catalog/lock.  The family is then treated identically to a
 * kit family by the load-layer gate and the audit.
 */
export declare function recordDynamicFamily(familyId: string): void;
/**
 * Whether a family was admitted dynamically through the R024 scale-out
 * pipeline (as opposed to the static kit).
 */
export declare function isDynamicFamily(familyId: string): boolean;
/** The set of dynamically admitted family ids (debug / test surface). */
export declare function dynamicFamiliesSet(): ReadonlySet<string>;
/** Test seam: clear the dynamic families registry. */
export declare function clearDynamicFamilies(): void;
//# sourceMappingURL=provenance.d.ts.map