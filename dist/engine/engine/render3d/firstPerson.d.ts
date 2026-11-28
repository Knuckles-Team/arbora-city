/**
 * First-person view mode — 1.75 m eye height, terrain-aware,
 * smooth transitions from overview, walking controls (WASD).
 *
 * Three.js is a peer dependency; imported lazily.
 * Camera transforms and character state management only — actual
 * Three.js camera creation happens in the scene module.
 */
import type { WorldData } from '../worldgen.js';
/** Eye height above ground — 1.75 m (standard human eye level) */
export declare const EYE_HEIGHT = 1.75;
export interface InputState {
    forward: boolean;
    backward: boolean;
    left: boolean;
    right: boolean;
    sprint: boolean;
    mouseDeltaX: number;
    mouseDeltaY: number;
}
export interface FirstPersonState {
    /** Active (in first-person mode) */
    active: boolean;
    /** Current position (world space) */
    position: {
        x: number;
        z: number;
        y: number;
    };
    /** Current rotation (yaw in radians, pitch in radians) */
    rotation: {
        yaw: number;
        pitch: number;
    };
    /** Previous camera position (for transition interpolation) */
    prevPosition: {
        x: number;
        z: number;
        y: number;
    };
    prevRotation: {
        yaw: number;
        pitch: number;
    };
    /** Transition progress 0→1 */
    transition: number;
    /** Transition direction: 'enter' or 'exit' */
    transitionDir: 'enter' | 'exit' | null;
    /** Current speed */
    speed: number;
    /** Head bob phase */
    headBobPhase: number;
    /** Vertical velocity (for gravity) */
    verticalVel: number;
    /** Whether on ground */
    onGround: boolean;
    /** Input state */
    input: InputState;
    /** Building being explored (interior mode) */
    interiorBuildingId: string | null;
}
/**
 * Enter first-person mode at a world position.
 * Smoothly transitions from the current camera view.
 *
 * @param buildingId — the building the player is entering (optional)
 * @param startX, startZ — initial position (defaults to building door)
 */
export declare function enter(buildingId: string | null, startX?: number, startZ?: number, world?: WorldData): void;
/**
 * Exit first-person mode, transitioning back to overview.
 */
export declare function exit(): void;
/**
 * Update first-person state each frame.
 */
export declare function tick(dt: number): void;
/**
 * Get the current input state.
 */
export declare function getInput(): InputState;
/**
 * Get the current camera transform for the renderer.
 */
export declare function getTransform(): {
    x: number;
    y: number;
    z: number;
    yaw: number;
    pitch: number;
};
/**
 * Check if first-person mode is active.
 */
export declare function isActive(): boolean;
//# sourceMappingURL=firstPerson.d.ts.map