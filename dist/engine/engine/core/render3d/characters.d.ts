/**
 * @file characters.ts
 * @description The character layer for the 3D city (CITY-WORLD-R033,
 * built on the shared rig per OVERSTORY-DESIGN-R012.4): every character is
 * a clone of the one pinned shared rig (the borrowed third-party rider
 * roster left the city), skinned on its own cloned skeleton with a
 * per-character AnimationMixer playing the shared eight-clip set — the
 * locomotion clips the rig ships plus the rest completed by
 * `completeClipSet` (R012.4). Silhouette, outfit and colour encode agent
 * type and role through the shared palette's `role-*` tokens (R025); the
 * simulated operators (kind 'npc') wear the core accent and are labelled
 * simulated in the label layer (R005/R023). Names are screen-space labels
 * (labelLayer.ts, R012.7) — the pseudonymous id (R020), not a sprite.
 * State switches crossfade through the shared blender (at most 0.25 s);
 * a failed rig pin degrades to the declared marker placeholder and emits
 * a typed asset.failed event (R010/R013) — never a silent freeze.
 */
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { world as SimWorld } from '../sim';
export type World = typeof SimWorld;
export interface CharactersApi {
    /** One frame of character updates (clip blend, position, bubble). */
    update(dtReal: number, timeAcc: number): void;
    /** Show a speech bubble above one character for a couple of seconds. */
    say(charId: string, text: string): void;
    /** Detach from the scene and release this layer's GPU resources. */
    dispose(): void;
    /**
     * Update avatar character positions each frame (R023).
     * Avatars use a special marker mesh (gold diamond) instead of the rig.
     */
    updateAvatars(dtReal: number, _timeAcc: number): void;
    /** Release GPU resources for the avatar marker layer. */
    disposeAvatars(): void;
}
export declare function initCharacters(scene: THREE.Scene, world: World, markerRoot: THREE.Object3D | null, loadPinnedGLB: (url: string) => Promise<GLTF>, camera?: THREE.Camera, groundHeight?: (x: number, z: number) => number): Promise<CharactersApi>;
//# sourceMappingURL=characters.d.ts.map