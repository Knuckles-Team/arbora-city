// Avatar and vehicle controls for Arbora City.
// Handles mode transitions, camera control, walking, vehicles, and input.

import { bus, makeEvent } from './core/events';
import { inWater } from './core/layout';
import { terrainHeight } from './core/worldgen';

/** The avatar's published presence: where it stands and what it is doing. */
export interface PresenceData {
  avatar: { x: number; z: number; heading: number };
  state: string;
}

// ---- Types -------------------------------------------------------------------

export type AvatarMode = 'Overview' | 'Street' | 'FirstPerson' | 'Interior' | 'Vehicle';

export type VehicleType =
  | 'car' | 'van' | 'SUV' | 'bus' | 'taxi'
  | 'police' | 'ambulance' | 'fire' | 'plane' | 'boat';

export type OccupancyState = 'Parked' | 'Occupied' | 'DataDriven' | 'Wrecked';

export interface InputState {
  keys: Record<string, boolean>;
  mouseX: number;
  mouseY: number;
  mouseDeltaX: number;
  mouseDeltaY: number;
  mouseDown: boolean;
  gamepadIndex: number | null;
  touchIds: Map<number, { startX: number; startY: number; curX: number; curY: number }>;
  pointerLocked: boolean;
}

export interface AvatarState {
  position: { x: number; z: number; height: number };
  heading: number;         // radians, 0 = +Z (north), clockwise
  pitch: number;           // radians, 0 = horizon, +/- = up/down
  mode: AvatarMode;
  velocity: number;
  vehicleType: VehicleType | null;
  occupancy: OccupancyState | null;
  characterId: string | null;
  input: InputState;
  eyeHeight: number;
}

// ---- Constants ---------------------------------------------------------------

const EYE_HEIGHT_STREET = 1.75;
const EYE_HEIGHT_FIRST_PERSON = 1.65;
const CAMERA_TWEEN_S = 1.0;          // 1-second transitions
const WALK_SPEED = 3.5;             // m/s on foot

// ---- Quat helpers (slerp, from-to) -------------------------------------------

interface Quat { x: number; y: number; z: number; w: number }

function quatIdentity(): Quat { return { x: 0, y: 0, z: 0, w: 1 }; }

// ---- Input management --------------------------------------------------------

export const defaultInput: InputState = {
  keys: {},
  mouseX: 0, mouseY: 0,
  mouseDeltaX: 0, mouseDeltaY: 0,
  mouseDown: false,
  gamepadIndex: null,
  touchIds: new Map(),
  pointerLocked: false,
};

const ACTION_MAP: Record<string, string[]> = {
  moveForward:    ['KeyW', 'ArrowUp'],
  moveBackward:   ['KeyS', 'ArrowDown'],
  turnLeft:       ['KeyA', 'ArrowLeft'],
  turnRight:      ['KeyD', 'ArrowRight'],
  ascend:         ['KeyQ'],
  descend:        ['KeyE'],
  sprint:         ['ShiftLeft', 'ShiftRight'],
  enterVehicle:   ['KeyF'],
  exitVehicle:    ['KeyF'],
  toggleMode:     ['Tab'],
};

let actionBindings: Record<string, string[]> = JSON.parse(JSON.stringify(ACTION_MAP));

export function getActionBindings(): Record<string, string[]> { return JSON.parse(JSON.stringify(actionBindings)); }

export function setActionBinding(action: string, keys: string[]): void {
  if (ACTION_MAP[action]) {
    actionBindings[action] = keys;
    bus.emit(makeEvent('mode.selected', {}, `Action '${action}' rebound`));
  }
}

export function resetActionBindings(): void {
  actionBindings = JSON.parse(JSON.stringify(ACTION_MAP));
  bus.emit(makeEvent('mode.selected', {}, 'Action bindings reset to default'));
}

export function setInput(state: Partial<InputState>): void {
  inputState = { ...inputState, ...state };
}

let inputState: InputState = { ...defaultInput };

export function setInputState(state: InputState): void { inputState = state; }
export function getInputState(): InputState { return inputState; }

// ---- Mode machine ------------------------------------------------------------

let currentMode: AvatarMode = 'Overview';

// ---- World seed ---------------------------------------------------------------

let worldSeed: number | null = null;

/** The mounted world's seed. Every world query of the avatar — ground height, walkable water — needs it; the host sets it at mount. */
export function setAvatarWorldSeed(seed: number): void {
  worldSeed = seed;
}

function requireWorldSeed(): number {
  if (worldSeed === null) throw new Error('AVATAR_WORLD_NOT_SEEDED');
  return worldSeed;
}

export function setMode(mode: AvatarMode): void {
  if (mode === currentMode) return;
  const prev = currentMode;
  currentMode = mode;
  bus.emit(makeEvent('mode.selected', { mode }, `Camera mode: ${prev} -> ${mode}`));
}

export function getMode(): AvatarMode { return currentMode; }

// ---- Camera tween state ------------------------------------------------------

interface CameraTween {
  active: boolean;
  startQuat: Quat;
  endQuat: Quat;
  startPitch: number;
  endPitch: number;
  elapsed: number;
  duration: number;
}

const cameraTween: CameraTween = {
  active: false, startQuat: quatIdentity(), endQuat: quatIdentity(),
  startPitch: 0, endPitch: 0, elapsed: 0, duration: CAMERA_TWEEN_S,
};

function updateCameraTween(dt: number): void {
  if (!cameraTween.active) return;
  cameraTween.elapsed += dt;
  if (cameraTween.elapsed >= cameraTween.duration) {
    cameraTween.active = false;
  }
}

// ---- Avatar state ------------------------------------------------------------

const avatarState: AvatarState = {
  position: { x: 0, z: 0, height: 0 },
  heading: 0,
  pitch: -0.2,
  mode: 'Overview',
  velocity: 0,
  vehicleType: null,
  occupancy: null,
  characterId: null,
  input: { ...defaultInput },
  eyeHeight: EYE_HEIGHT_STREET,
};

export function getAvatarState(): AvatarState {
  return avatarState;
}

// ---- Vehicle management ------------------------------------------------------

const VEHICLE_PROPERTIES: Record<VehicleType, { maxSpeed: number; turnRate: number; width: number; length: number }> = {
  car:      { maxSpeed: 14, turnRate: 2.2, width: 1.8, length: 4.2 },
  van:      { maxSpeed: 12, turnRate: 1.8, width: 2.0, length: 5.0 },
  SUV:      { maxSpeed: 13, turnRate: 1.9, width: 1.9, length: 4.6 },
  bus:      { maxSpeed: 10, turnRate: 1.4, width: 2.5, length: 10.0 },
  taxi:     { maxSpeed: 13, turnRate: 2.0, width: 1.8, length: 4.2 },
  police:   { maxSpeed: 18, turnRate: 2.4, width: 1.8, length: 4.4 },
  ambulance:{ maxSpeed: 16, turnRate: 2.0, width: 1.9, length: 5.0 },
  fire:     { maxSpeed: 17, turnRate: 1.6, width: 2.4, length: 8.0 },
  plane:    { maxSpeed: 40, turnRate: 3.0, width: 1.2, length: 3.0 },
  boat:     { maxSpeed: 8, turnRate: 1.2, width: 1.5, length: 4.0 },
};

interface VehicleEntity {
  type: VehicleType;
  x: number; z: number;
  heading: number;
  occupancy: OccupancyState;
  speed: number;
  wreckTimer: number;
}

const vehicles: VehicleEntity[] = [];

let vehicleSeq = 0;
export function spawnVehicle(type: VehicleType, x: number, z: number): VehicleEntity {
  const v: VehicleEntity = {
    type, x, z, heading: 0, occupancy: 'Parked', speed: 0, wreckTimer: 0,
  };
  vehicles.push(v);
  bus.emit(makeEvent('character.spawned', { character: `vehicle-${type}-${++vehicleSeq}` }, `${type} parked at ${x.toFixed(0)}, ${z.toFixed(0)}`));
  return v;
}

export function getVehicles(): readonly VehicleEntity[] { return vehicles; }

export function setVehicleOccupancy(vehicleIdx: number, state: OccupancyState): void {
  const v = vehicles[vehicleIdx];
  if (!v) return;
  v.occupancy = state;
  bus.emit(makeEvent('character.idle', { character: `vehicle-${v.type}-${vehicleSeq - (vehicles.length - 1 - vehicleIdx)}`, type: v.type }, `${v.type}: ${state}`));
}

export function wreckVehicle(vehicleIdx: number): void {
  const v = vehicles[vehicleIdx];
  if (!v) return;
  v.occupancy = 'Wrecked';
  v.speed = 0;
  v.wreckTimer = 60; // 60 seconds before tow
  bus.emit(makeEvent('character.traveling', { character: `vehicle-${v.type}`, type: v.type, detail: 'wrecked' }, `${v.type} wrecked`));
}

// ---- Enter / exit vehicles ---------------------------------------------------

export function enterVehicle(type: VehicleType): boolean {
  const idx = vehicles.findIndex(v => v.occupancy === 'Parked' && v.type === type);
  if (idx === -1) {
    // Find any parkable vehicle
    const any = vehicles.findIndex(v => v.occupancy === 'Parked');
    if (any === -1) return false;
    // Spawn a new one
    spawnVehicle(type, avatarState.position.x, avatarState.position.z);
  }
  const v = vehicles[idx] || vehicles[vehicles.length - 1];
  v.occupancy = 'Occupied';
  v.x = avatarState.position.x;
  v.z = avatarState.position.z;
  v.heading = avatarState.heading;
  avatarState.vehicleType = type;
  avatarState.occupancy = 'Occupied';
  setMode('Vehicle');
  return true;
}

export function exitVehicle(): boolean {
  if (!avatarState.vehicleType) return false;
  const v = vehicles.find(v => v.type === avatarState.vehicleType && v.occupancy === 'Occupied');
  if (v) {
    v.occupancy = 'Parked';
    v.x = avatarState.position.x;
    v.z = avatarState.position.z;
  }
  avatarState.vehicleType = null;
  avatarState.occupancy = null;
  setMode('Street');
  return true;
}

// ---- Tick (main update) ------------------------------------------------------

export function tick(dt: number): AvatarState {
  updateCameraTween(dt);

  switch (currentMode) {
    case 'Street':
    case 'FirstPerson':
      tickWalking(dt);
      break;
    case 'Vehicle':
      tickVehicle(dt);
      break;
    case 'Overview':
      tickOverview();
      break;
    case 'Interior':
      tickInterior();
      break;
  }

  // Clamp position to city bounds
  const b = 60;
  avatarState.position.x = Math.max(-b, Math.min(b, avatarState.position.x));
  avatarState.position.z = Math.max(-b, Math.min(b, avatarState.position.z));

  // Clamp heading
  avatarState.heading = ((avatarState.heading % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

  // Clamp pitch
  avatarState.pitch = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, avatarState.pitch));

  // Eye height
  avatarState.eyeHeight = currentMode === 'FirstPerson' ? EYE_HEIGHT_FIRST_PERSON : EYE_HEIGHT_STREET;

  // Terrain-aware height
  const terr = terrainHeight(avatarState.position.x, avatarState.position.z, requireWorldSeed());
  avatarState.position.height = Math.max(terr, 0.02);

  // Pointer lock updates
  if (inputState.pointerLocked) {
    avatarState.heading += inputState.mouseDeltaX * 0.002;
    avatarState.pitch -= inputState.mouseDeltaY * 0.002;
    inputState.mouseDeltaX = 0;
    inputState.mouseDeltaY = 0;
  }

  // Publish presence when position changes

  // Vehicle occupancy decay for wrecked vehicles
  for (const v of vehicles) {
    if (v.occupancy === 'Wrecked') {
      v.wreckTimer -= dt;
      if (v.wreckTimer <= 0) {
        v.occupancy = 'DataDriven';
        bus.emit(makeEvent('character.traveling', { character: `vehicle-${v.type}`, type: v.type }, `${v.type} towed away`));
      }
    }
  }

  return { ...avatarState, input: { ...inputState } };
}

// ---- Mode tickers ------------------------------------------------------------

function tickWalking(dt: number): void {
  const keys = inputState.keys;
  const isSprinting = keys['ShiftLeft'] || keys['ShiftRight'];
  const speed = isSprinting ? WALK_SPEED * 1.8 : WALK_SPEED;
  let dx = 0, dz = 0;

  const forward = keys['KeyW'] || keys['ArrowUp'];
  const backward = keys['KeyS'] || keys['ArrowDown'];
  const left = keys['KeyA'] || keys['ArrowLeft'];
  const right = keys['KeyD'] || keys['ArrowRight'];

  if (forward) dz -= speed * dt;
  if (backward) dz += speed * dt;
  if (left) dx -= Math.sin(avatarState.heading) * speed * dt;
  if (right) dx += Math.sin(avatarState.heading) * speed * dt;

  // Forward/backward relative to heading
  const cosH = Math.cos(avatarState.heading);
  const sinH = Math.sin(avatarState.heading);
  const fx = -dz * sinH + dx * cosH;
  const fz = -dz * cosH - dx * sinH;

  const nx = avatarState.position.x + fx;
  const nz = avatarState.position.z + fz;

  // Walkable check: not in water
  if (!inWater(nx, nz, requireWorldSeed())) {
    avatarState.position.x = nx;
    avatarState.position.z = nz;
  }

  avatarState.velocity = Math.hypot(fx / dt, fz / dt);

  // Ascend / descend
  if (keys['KeyQ']) avatarState.pitch += 1.5 * dt;
  if (keys['KeyE']) avatarState.pitch -= 1.5 * dt;

  // Terrain-aware height
  const terr = terrainHeight(avatarState.position.x, avatarState.position.z, requireWorldSeed());
  avatarState.position.height = Math.max(terr, 0.02);
}

function tickVehicle(dt: number): void {
  if (!avatarState.vehicleType) { setMode('Street'); return; }
  const props = VEHICLE_PROPERTIES[avatarState.vehicleType];
  const keys = inputState.keys;
  const maxSpeed = props.maxSpeed;
  const turnRate = props.turnRate;

  // Acceleration
  if (keys['KeyW'] || keys['ArrowUp']) {
    avatarState.velocity += maxSpeed * 0.4 * dt;
  } else if (keys['KeyS'] || keys['ArrowDown']) {
    avatarState.velocity -= maxSpeed * 0.5 * dt;
  } else {
    // Friction
    avatarState.velocity *= Math.max(0, 1 - 1.5 * dt);
  }
  avatarState.velocity = Math.max(0, Math.min(maxSpeed, avatarState.velocity));

  // Steering (A/D or gamepad)
  let steerInput = 0;
  if (keys['KeyA'] || keys['ArrowLeft']) steerInput = 1;
  if (keys['KeyD'] || keys['ArrowRight']) steerInput = -1;

  if (avatarState.velocity > 0.5) {
    avatarState.heading += steerInput * turnRate * (avatarState.velocity / maxSpeed) * dt;
  }

  const dx = Math.sin(avatarState.heading) * avatarState.velocity * dt;
  const dz = Math.cos(avatarState.heading) * avatarState.velocity * dt;
  const nx = avatarState.position.x - dx;
  const nz = avatarState.position.z - dz;

  if (!inWater(nx, nz, requireWorldSeed())) {
    avatarState.position.x = nx;
    avatarState.position.z = nz;
  }

  // Update vehicle entity position
  const v = vehicles.find(v => v.type === avatarState.vehicleType && v.occupancy === 'Occupied');
  if (v) {
    v.x = avatarState.position.x;
    v.z = avatarState.position.z;
    v.heading = avatarState.heading;
    v.speed = avatarState.velocity;
  }
}

function tickOverview(): void {
  // In overview mode, camera orbits at a fixed height. Mouse drag rotates.
  if (inputState.mouseDown) {
    avatarState.heading += inputState.mouseDeltaX * 0.005;
    avatarState.pitch = Math.max(-Math.PI / 3, avatarState.pitch + inputState.mouseDeltaY * 0.005);
  }
  inputState.mouseDeltaX = 0;
  inputState.mouseDeltaY = 0;
  avatarState.velocity = 0;
}

function tickInterior(): void {
  // Interior: no movement, just look around
  if (inputState.pointerLocked) {
    avatarState.heading += inputState.mouseDeltaX * 0.003;
    avatarState.pitch -= inputState.mouseDeltaY * 0.003;
    inputState.mouseDeltaX = 0;
    inputState.mouseDeltaY = 0;
  }
  avatarState.velocity = 0;
}

// ---- Presence publishing -----------------------------------------------------

let presenceCallback: ((presence: PresenceData) => void) | null = null;

export function onPresence(cb: (presence: PresenceData) => void): void {
  presenceCallback = cb;
}

export function publishPresence(): PresenceData {
  const presence: PresenceData = {
    avatar: {
      x: avatarState.position.x,
      z: avatarState.position.z,
      heading: avatarState.heading,
    },
    state: currentMode,
  };
  if (presenceCallback) presenceCallback(presence);
  // Also emit as a bus event for other subsystems
  bus.emit(makeEvent('character.traveling', { avatar: JSON.stringify(presence) }, `Avatar: ${presence.avatar.x.toFixed(1)}, ${presence.avatar.z.toFixed(1)}`));
  return presence;
}

// ---- Init --------------------------------------------------------------------

export function initAvatar(): void {
  bus.emit(makeEvent('mode.selected', { mode: 'Overview' }, 'Camera mode: Overview'));
}

// ---- Public getters/setters --------------------------------------------------

export function setPosition(x: number, z: number): void {
  avatarState.position.x = x;
  avatarState.position.z = z;
}

export function setCharacter(charId: string): void {
  avatarState.characterId = charId;
  // If it's the player character, default to Street mode
  if (charId === 'player') setMode('Street');
}

export function setVehicleType(type: VehicleType | null): void {
  avatarState.vehicleType = type;
  if (type) {
    setMode('Vehicle');
    avatarState.occupancy = 'Occupied';
  } else {
    setMode('Street');
    avatarState.occupancy = null;
  }
}
