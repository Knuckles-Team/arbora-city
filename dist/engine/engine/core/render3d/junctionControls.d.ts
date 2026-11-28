import * as THREE from 'three';
import type { RoadGraph } from '../../scene3d/roads';
/** Owns the instanced control meshes so road edits replace, rather than accumulate, them. */
export declare function createJunctionControls(scene: THREE.Scene, graph: RoadGraph, poleGeometry: THREE.BufferGeometry, signalGeometry: THREE.BufferGeometry, poleMaterial: THREE.Material, terrainHeight: (x: number, z: number) => number, legacyPositions: readonly {
    x: number;
    z: number;
    rotation: number;
}[]): {
    rebuild: (next: RoadGraph) => void;
    update: (elapsed: number) => void;
    dispose: () => void;
};
//# sourceMappingURL=junctionControls.d.ts.map