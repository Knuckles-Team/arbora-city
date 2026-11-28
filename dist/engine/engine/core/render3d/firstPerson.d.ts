/**
 * @file firstPerson.ts
 * @description First-person camera mode for the city exterior
 * (CITY-INTERIORS-R004): the player walks the city at street level with WASD
 * movement, mouse look, grounded physics, jumping, and collision against
 * building footprints.  The system lives behind the existing orbit controls
 * so the overview / street views remain fully usable — this is a fourth
 * camera mode layer on top of the shared THREE.PerspectiveCamera.
 */
import * as THREE from 'three';
import type { Vec2 } from '../layout';
import type { Building } from '../sim';
/** The four supported camera modes. */
export type CameraMode = 'overview' | 'street' | 'first-person' | 'enterable';
/**
 * The FPS camera controller.  Call {@link update} once per frame with the
 * real-time delta (seconds).  The camera position is written directly onto
 * the passed `camera`; the look-direction is read back via `getDirection()`.
 */
export interface FirstPersonCamera {
    /** Change mode and optionally enable pointer-lock (first-person only). */
    setMode(mode: CameraMode): void;
    /** Current mode. */
    mode(): CameraMode;
    /** One frame of input processing: move, look, physics. */
    update(dt: number, camera: THREE.PerspectiveCamera): void;
    /** True while the FPS mode is active (first-person or enterable). */
    active(): boolean;
    /** Read the forward vector (local −Z in world space). */
    getDirection(): THREE.Vector3;
    /** Read the up vector (always (0,1,0)). */
    getUp(): THREE.Vector3;
    /** Read the current Y height of the camera. */
    height(): number;
    /** Read current horizontal position (x, z). */
    position2d(): Vec2;
    /** Set the initial position when entering this mode. */
    setPosition(x: number, z: number): void;
    /**
     * Re-resolve the ground height at the current position using the given
     * ground function (set once at init, re-readable when the scene swaps).
     */
    setGroundHeight(gh: (x: number, z: number) => number): void;
    /**
     * Update the building positions used for collision detection.
     * Called whenever the sim world buildings are replaced.
     */
    setBuildings(buildings: Readonly<Record<string, Building>>): void;
    /** Attach the DOM key listeners. Call once after creation. */
    attach(): void;
    /** Release pointer-lock and all DOM listeners. */
    dispose(): void;
}
export declare function createFirstPersonCamera(): FirstPersonCamera;
//# sourceMappingURL=firstPerson.d.ts.map