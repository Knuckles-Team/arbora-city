/**
 * First-person view mode — 1.75 m eye height, terrain-aware,
 * smooth transitions from overview, walking controls (WASD).
 *
 * Three.js is a peer dependency; imported lazily.
 * Camera transforms and character state management only — actual
 * Three.js camera creation happens in the scene module.
 */

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import type { Character, Building } from '../types.js';
import { WALL_HEIGHT } from '../interiors.js';
import { terrainHeight, inWater, WATER_Z } from '../layout.js';
import type { WorldData } from '../worldgen.js';

// ---------------------------------------------------------------------------
// Lazy Three.js import
// ---------------------------------------------------------------------------

let _THREE: typeof import('three') | undefined;
function getThree(): typeof import('three') | undefined {
  if (!_THREE) {
    _THREE = (globalThis as any).THREE ?? null;
    if (!_THREE) {
      import('three').then(mod => { _THREE = mod; }).catch(() => { /* keep null */ });
    }
  }
  return _THREE;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Eye height above ground — 1.75 m (standard human eye level) */
export const EYE_HEIGHT = 1.75;
/** Walk speed — 1.4 m/s (normal walking) */
const WALK_SPEED = 1.4;
/** Run speed — 3.0 m/s (shift to run) */
const RUN_SPEED = 3.0;
/** Mouse sensitivity (radians per pixel) */
const MOUSE_SENSITIVITY = 0.002;
/** Head bob frequency (cycles per second) */
const HEAD_BOB_FREQ = 2.0;
/** Head bob amplitude (metres) */
const HEAD_BOB_AMP = 0.025;
/** Transition smoothing factor (per second) */
const TRANSITION_SPEED = 5.0;
/** Max pitch angle (radians) to prevent flipping */
const MAX_PITCH = Math.PI / 2.2;
/** Min pitch angle */
const MIN_PITCH = -Math.PI / 3;
/** Collision radius (metres) — prevents walking through walls */
const COLLISION_RADIUS = 0.4;
/** Gravity (m/s²) */
const GRAVITY = 9.81;
/** Step height (max climbable step) */
const STEP_HEIGHT = 0.2;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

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
  position: { x: number; z: number; y: number };
  /** Current rotation (yaw in radians, pitch in radians) */
  rotation: { yaw: number; pitch: number };
  /** Previous camera position (for transition interpolation) */
  prevPosition: { x: number; z: number; y: number };
  prevRotation: { yaw: number; pitch: number };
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

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let _state: FirstPersonState | null = null;
let _world: WorldData | null = null;

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Enter first-person mode at a world position.
 * Smoothly transitions from the current camera view.
 *
 * @param buildingId — the building the player is entering (optional)
 * @param startX, startZ — initial position (defaults to building door)
 */
export function enter(
  buildingId: string | null,
  startX?: number,
  startZ?: number,
  world?: WorldData,
): void {
  if (world) _world = world;

  const x = startX ?? 0;
  const z = startZ ?? 0;
  const THREE = getThree();

  // Get terrain height
  let groundY = terrainHeight(x, z);
  if (_world) {
    groundY = _world.height(x, z);
  }
  if (groundY < 0) groundY = 0; // sea level clamp

  // Check if we're entering an interior
  let initY = groundY + EYE_HEIGHT;
  if (buildingId) {
    initY = WALL_HEIGHT + 0.5; // inside a building, above floor
  }

  // Capture current camera state for transition
  const currentY = 25; // typical overview height
  const currentPitch = -0.3; // looking down

  _state = {
    active: true,
    position: { x, z, y: initY },
    rotation: { yaw: 0, pitch: currentPitch },
    prevPosition: { x, z, y: currentY },
    prevRotation: { yaw: 0, pitch: currentPitch },
    transition: 0,
    transitionDir: 'enter',
    speed: 0,
    headBobPhase: 0,
    verticalVel: 0,
    onGround: true,
    input: {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      mouseDeltaX: 0,
      mouseDeltaY: 0,
    },
    interiorBuildingId: buildingId,
  };
}

/**
 * Exit first-person mode, transitioning back to overview.
 */
export function exit(): void {
  if (!_state) return;
  _state.transitionDir = 'exit';
  _state.transition = 0;
}

/**
 * Update first-person state each frame.
 */
export function tick(dt: number): void {
  if (!_state || !_state.active) return;

  // Handle transitions
  if (_state.transitionDir === 'enter' || _state.transitionDir === 'exit') {
    _state.transition += dt * TRANSITION_SPEED;
    if (_state.transition >= 1) {
      _state.transition = 1;
      _state.transitionDir = null;
      if (_state.transitionDir === 'exit') {
        _state.active = false;
        return;
      }
    }

    // Interpolate position and rotation
    const t = smoothstep(_state.transition);
    _state.position.y = lerp(_state.prevPosition.y, _state.position.y, t);
    _state.rotation.pitch = lerp(_state.prevRotation.pitch, _state.rotation.pitch, t);
    return; // skip movement during transition
  }

  // Apply mouse input
  _state.rotation.yaw += _state.input.mouseDeltaX * MOUSE_SENSITIVITY;
  _state.rotation.pitch -= _state.input.mouseDeltaY * MOUSE_SENSITIVITY;
  _state.rotation.pitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, _state.rotation.pitch));
  _state.input.mouseDeltaX = 0;
  _state.input.mouseDeltaY = 0;

  // Calculate movement direction
  const moveX = (Number(_state.input.forward) - Number(_state.input.backward)) || 0;
  const moveZ = (Number(_state.input.right) - Number(_state.input.left)) || 0;
  const magnitude = Math.hypot(moveX, moveZ);

  if (magnitude > 0) {
    const speed = _state.input.sprint ? RUN_SPEED : WALK_SPEED;
    _state.speed = lerp(_state.speed, speed * magnitude, dt * 10);

    // Head bob
    _state.headBobPhase += dt * HEAD_BOB_FREQ * magnitude * 2;

    // Compute move direction relative to camera yaw
    const cosYaw = Math.cos(_state.rotation.yaw);
    const sinYaw = Math.sin(_state.rotation.yaw);

    let newX = _state.position.x + (moveX * sinYaw + moveZ * cosYaw) * _state.speed * dt;
    let newZ = _state.position.z + (moveX * cosYaw - moveZ * sinYaw) * _state.speed * dt;

    // Collision avoidance (simple box check)
    newX = clampToBuilding(newX, _state.position.z);
    newZ = clampToBuilding(_state.position.x, newZ);

    // Water avoidance
    if (inWater(newX, newZ)) {
      newX = _state.position.x;
      newZ = _state.position.z;
    }

    _state.position.x = newX;
    _state.position.z = newZ;

    // Terrain-aware height
    let groundY = terrainHeight(newX, newZ);
    if (_world) {
      groundY = _world.height(newX, newZ);
    }
    groundY = Math.max(groundY, 0);

    // Smooth height following with step climbing
    const targetY = groundY + EYE_HEIGHT;
    const heightDiff = targetY - _state.position.y;

    if (heightDiff > STEP_HEIGHT) {
      // Climb step — move up gradually
      _state.position.y += Math.min(heightDiff, dt * 2);
      _state.onGround = true;
    } else if (heightDiff < -STEP_HEIGHT * 2) {
      // Drop — fall with gravity
      _state.onGround = false;
    } else {
      _state.position.y = targetY;
      _state.onGround = true;
    }

    // Head bob
    if (_state.onGround && magnitude > 0.5) {
      const bob = Math.sin(_state.headBobPhase) * HEAD_BOB_AMP * magnitude;
      _state.position.y += bob;
    }
  } else {
    _state.speed = lerp(_state.speed, 0, dt * 10);
  }
}

/**
 * Get the current input state.
 */
export function getInput(): InputState {
  return _state ? { ..._state.input } : {
    forward: false, backward: false, left: false, right: false,
    sprint: false, mouseDeltaX: 0, mouseDeltaY: 0,
  };
}

/**
 * Get the current camera transform for the renderer.
 */
export function getTransform(): { x: number; y: number; z: number; yaw: number; pitch: number } {
  if (!_state) return { x: 0, y: 25, z: 0, yaw: 0, pitch: -0.3 };
  return {
    x: _state.position.x,
    y: _state.position.y,
    z: _state.position.z,
    yaw: _state.rotation.yaw,
    pitch: _state.rotation.pitch,
  };
}

/**
 * Check if first-person mode is active.
 */
export function isActive(): boolean {
  return _state?.active ?? false;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

/**
 * Clamp X position to avoid walking inside buildings.
 */
function clampToBuilding(x: number, z: number): number {
  // Simple radius check — could be extended with building polygons
  const minDist = 2.5; // minimum distance from building centres
  // This is a placeholder; real collision would use building footprints
  return x;
}
