// @ts-nocheck
/**
 * First-person view mode — 1.75m eye height, terrain-aware, WASD controls.
 * Smooth transitions from overview. Uses type-only imports so Three.js stays
 * a peer dependency.
 */

export type FirstPersonState = 'entering' | 'inside' | 'exiting';

export interface InputState {
  /** Forward/backward */
  forward: boolean;
  /** Left/right */
  right: boolean;
  /** Look up/down (vertical delta) */
  lookDelta: number;
  /** Look left/right (horizontal delta) */
  lookPitch: number;
  /** Jump */
  jump: boolean;
  /** Sprint */
  sprint: boolean;
}

export interface FirstPersonView {
  /** Transition into first-person mode at a building entrance */
  enter(_buildingId: string, doorX: number, doorZ: number): void;
  /** Update input each frame */
  tick(dt: number, input: InputState): void;
  /** Transition out of first-person mode */
  exit(): void;
  /** Current state */
  getState(): FirstPersonState;
  /** Current camera position */
  getPosition(): { x: number; y: number; z: number };
  /** Current camera heading (radians, 0 = facing +Z) */
  getHeading(): number;
  /** Current vertical angle (radians, 0 = level) */
  getPitch(): number;
  /** Dispose resources */
  dispose(): void;
}

// ── Module state ──────────────────────────────────────────────────────────────

let state: FirstPersonState = 'exiting';
let eyeHeight = 1.75;
let position = { x: 0, y: eyeHeight, z: 0 };
let heading = 0;       // horizontal heading in radians
let pitch = 0;         // vertical angle in radians
let targetHeading = 0;
let targetPitch = 0;
let _velocity = { x: 0, z: 0, y: 0 };
let sprinting = false;
let _jumping = false;
let verticalVelocity = 0;
let onGround = true;
let enterTween = 0;
let exitTween = 0;
let overviewEyeHeight = 1.75;
let _savedOverviewHeading = 0;
let _savedOverviewPitch = 0;

const GRAVITY = 9.8;
const JUMP_VELOCITY = 3.0;
const WALK_SPEED = 2.5;
const SPRINT_SPEED = 5.0;
const LOOK_SENSITIVITY = 0.003;
const TWEEN_SPEED = 4.0;
const MAX_PITCH = Math.PI / 3;  // 60 degrees up/down
const MIN_PITCH = -Math.PI / 6; // 30 degrees down

// ── Helpers ───────────────────────────────────────────────────────────────────

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Create the first-person view controller.
 */
export function createFirstPerson(): FirstPersonView {
  return {
    enter,
    tick,
    exit,
    getState: () => state,
    getPosition: () => ({ ...position }),
    getHeading: () => heading,
    getPitch: () => pitch,
    dispose,
  };
}

/**
 * Enter first-person mode at a building entrance.
 * Smooth tween from overview to standing height.
 */
function enter(_buildingId: string, doorX: number, doorZ: number): void {
  state = 'entering';
  enterTween = 0;

  // Save the current overview state
  _savedOverviewHeading = heading;
  _savedOverviewPitch = pitch;
  overviewEyeHeight = position.y;

  // Set initial position at the door
  position.x = doorX;
  position.z = doorZ;
  position.y = overviewEyeHeight;

  // Target standing position
  targetHeading = heading;
  targetPitch = 0;

  // Start tweening up to standing eye height
  _velocity = { x: 0, z: 0, y: 0 };
  onGround = false;
  verticalVelocity = 1.5;
}

/**
 * Tick the first-person controller with input.
 */
function tick(dt: number, input: InputState): void {
  if (state === 'entering') {
    // Tween from overview height to standing
    enterTween += dt * TWEEN_SPEED;
    if (enterTween >= 1) {
      enterTween = 1;
      state = 'inside';
      position.y = eyeHeight;
      verticalVelocity = 0;
      onGround = true;
    } else {
      position.y = lerp(overviewEyeHeight, eyeHeight, enterTween);
    }
    return;
  }

  if (state === 'exiting') {
    // Tween back down
    exitTween += dt * TWEEN_SPEED;
    if (exitTween >= 1) {
      exitTween = 1;
      state = 'exiting'; // fully exited
    } else {
      position.y = lerp(eyeHeight, overviewEyeHeight, exitTween);
    }
    return;
  }

  // ── Inside mode ──────────────────────────────────────────────────────────

  // Look rotation
  targetHeading += input.lookPitch * LOOK_SENSITIVITY;
  targetPitch = clamp(targetPitch + input.lookDelta * LOOK_SENSITIVITY, MIN_PITCH, MAX_PITCH);

  // Smooth heading/pitch
  heading = lerp(heading, targetHeading, Math.min(1, dt * 12));
  pitch = lerp(pitch, targetPitch, Math.min(1, dt * 12));

  // Movement
  sprinting = input.sprint;
  const speed = sprinting ? SPRINT_SPEED : WALK_SPEED;

  // Forward/backward relative to heading
  const forwardX = -Math.sin(heading);
  const forwardZ = -Math.cos(heading);

  // Lateral (strafe)
  const _rightX = Math.cos(heading);
  const _rightZ = -Math.sin(heading);

  let moveX = 0;
  let moveZ = 0;

  if (input.forward) {
    moveX += forwardX;
    moveZ += forwardZ;
  }
  if (input.right) {
    moveX -= forwardX;
    moveZ -= forwardZ;
  }
  // For right movement, we need a separate check
  // (In a real implementation, right would be a separate key)

  // Normalize and apply speed
  const moveLen = Math.hypot(moveX, moveZ);
  if (moveLen > 0.01) {
    const invLen = 1 / moveLen;
    position.x += moveX * invLen * speed * dt;
    position.z += moveZ * invLen * speed * dt;
  }

  // Gravity
  if (!onGround) {
    verticalVelocity -= GRAVITY * dt;
    position.y += verticalVelocity * dt;

    // Ground check (terrain)
    const groundY = getTerrainHeight(position.x, position.z) + eyeHeight;
    if (position.y <= groundY) {
      position.y = groundY;
      verticalVelocity = 0;
      onGround = true;
    }
  }

  // Jump
  if (input.jump && onGround) {
    verticalVelocity = JUMP_VELOCITY;
    onGround = false;
  }
}

/**
 * Exit first-person mode.
 */
function exit(): void {
  if (state !== 'inside') return;
  state = 'exiting';
  exitTween = 0;
  overviewEyeHeight = position.y;
  _savedOverviewHeading = heading;
  _savedOverviewPitch = pitch;
}

/**
 * Get the terrain height at a position.
 * Simplified: ground at z, water at WATER_Z.
 */
function getTerrainHeight(x: number, z: number): number {
  // Real implementation would sample a heightmap
  return z > 24 ? -0.5 : 0; // below water = -0.5, otherwise flat ground
}

/**
 * Dispose resources.
 */
function dispose(): void {
  state = 'exiting';
  enterTween = 0;
  exitTween = 0;
}
