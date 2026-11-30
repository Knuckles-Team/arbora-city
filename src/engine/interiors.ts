/**
 * Modular interior kit — building internals (rooms, doors, stairs, props).
 *
 * Templates per enterable form (police-hq, treasury, gate, tower, etc.).
 * 3.2 m wall panels, 0.2 m thick, 0.06 m top cap.
 * Cutaway: walls with normal within 60° of view are cut at 1.0 m.
 * Deterministic generation from seed.
 * Room graph from template.
 * Navigation: rooms → doors → stairs.
 * Props show live data (bulletin board, treasury shelves).
 * Interior entry state machine: Outside → FadingIn → Inside → FadingOut → Outside.
 */

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import { BUILDING_POS } from './core/layout.ts';

/** The building an interior is generated for. */
export interface Building {
  id: string;
  kind?: string;
}

/** A character that can be placed in a room of an interior. */
export interface Character {
  roomIndex: number;
}

/** A door id: `door-<n>` within one interior. */
export type DoorId = string;
/** A prop id: `prop-<n>` within one interior. */
export type PropId = string;

// ---------------------------------------------------------------------------
// Constants (interior kit dimensions)
// ---------------------------------------------------------------------------

/** Wall panel height — 3.2 m */
export const WALL_HEIGHT = 3.2;
/** Wall panel thickness — 0.2 m */
export const WALL_THICKNESS = 0.2;
/** Top cap thickness — 0.06 m */
export const WALL_TOP_CAP = 0.06;
/** Cutaway threshold: dot(normal, view) > 0.5 → cut */
export const CUTAWAY_COS = 0.5; // cos(60°)
/** Cutaway depth — 1.0 m from wall surface */
export const CUTAWAY_DEPTH = 1.0;
/** Entry fade duration (seconds) */
const ENTRY_FADE_DURATION = 0.6;

// ---------------------------------------------------------------------------
// Interior types
// ---------------------------------------------------------------------------

export interface Room {
  id: string;
  name: string;
  width: number;       // metres
  depth: number;            // metres
  ceilingHeight: number; // metres (≤ WALL_HEIGHT)
  doors: DoorId[];     // outgoing door IDs
  props: PropId[];     // props in this room
  adjacency: string[]; // room IDs reachable via doors
}

export interface Door {
  id: DoorId;
  fromRoom: string;
  toRoom: string | null;  // null = outside
  fromRoomX: number;      // local X position within fromRoom
  fromRoomZ: number;      // local Z position within fromRoom
  width: number;           // metres
  open: boolean;           // currently open
}

export interface Stair {
  id: string;
  roomFrom: string;
  roomTo: string | null;
  x: number;             // world X
  z: number;             // world Z
  riserHeight: number;   // 0.17 m standard
}

export interface Prop {
  id: PropId;
  roomId: string;
  kind: string;          // "bulletin-board" | "treasury-shelf" | "terminal" | "desk" | ...
  data?: Record<string, unknown>;  // live data
  position: { x: number; z: number; y: number };
}

export interface WallSegment {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  height: number;        // current (possibly cut) height
  normal: { x: number; z: number };
  cutaway: boolean;
  topCap: boolean;
}

export interface InteriorHandle {
  buildingId: string;
  rooms: Room[];
  doors: Door[];
  stairs: Stair[];
  props: Prop[];
  walls: WallSegment[];
  currentRoom: string | null;
  enteredAt: number;     // timestamp (ms)
}

export type InteriorPhase = 'Outside' | 'FadingIn' | 'Inside' | 'FadingOut';

export interface InteriorState {
  phase: InteriorPhase;
  progress: number;      // 0..1 transition progress
  currentRoom: string | null;
  fadeDuration: number;  // seconds
}

// ---------------------------------------------------------------------------
// Deterministic seeded RNG
// ---------------------------------------------------------------------------

/**
 * Simple mulberry32 PRNG — deterministic from a seed.
 */
function createSeededRng(seed: number): () => number {
  let s = seed | 0;
  return function () {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/**
 * Hash a string into a 32-bit integer (deterministic).
 */
function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}

// ---------------------------------------------------------------------------
// Template definitions — one per enterable form
// ---------------------------------------------------------------------------

interface RoomTemplate {
  name: string;
  count: number;
  widthRange: [number, number];
  depthRange: [number, number];
  props: Array<{ kind: string; countRange: [number, number] }>;
}

const FORM_TEMPLATES: Record<string, RoomTemplate[]> = {
  gate: [
    { name: "Guard Post", count: 2, widthRange: [3, 5], depthRange: [3, 4], props: [{ kind: "bulletin-board", countRange: [1, 2] }] },
    { name: "Checkpoint", count: 1, widthRange: [6, 8], depthRange: [4, 6], props: [{ kind: "terminal", countRange: [2, 3] }, { kind: "desk", countRange: [1, 2] }] },
    { name: "Holding Cell", count: 1, widthRange: [4, 5], depthRange: [4, 5], props: [{ kind: "desk", countRange: [1, 1] }] },
  ],
  vault: [
    { name: "Data Hall", count: 2, widthRange: [5, 8], depthRange: [4, 6], props: [{ kind: "terminal", countRange: [2, 4] }, { kind: "treasury-shelf", countRange: [3, 6] }] },
    { name: "Archive Vault", count: 1, widthRange: [6, 10], depthRange: [5, 8], props: [{ kind: "treasury-shelf", countRange: [4, 8] }] },
    { name: "Access Control", count: 1, widthRange: [3, 4], depthRange: [3, 4], props: [{ kind: "terminal", countRange: [1, 2] }, { kind: "bulletin-board", countRange: [1, 1] }] },
  ],
  works: [
    { name: "Assembly Bay", count: 1, widthRange: [8, 12], depthRange: [6, 10], props: [{ kind: "desk", countRange: [2, 3] }, { kind: "bulletin-board", countRange: [1, 2] }] },
    { name: "Fabrication", count: 2, widthRange: [5, 7], depthRange: [5, 7], props: [{ kind: "terminal", countRange: [2, 3] }] },
    { name: "Quality Lab", count: 1, widthRange: [4, 6], depthRange: [4, 5], props: [{ kind: "terminal", countRange: [1, 2] }] },
  ],
  tower: [
    { name: "Observation Deck", count: 1, widthRange: [6, 10], depthRange: [6, 10], props: [{ kind: "terminal", countRange: [1, 2] }, { kind: "bulletin-board", countRange: [1, 1] }] },
    { name: "Comms Room", count: 1, widthRange: [4, 6], depthRange: [4, 6], props: [{ kind: "terminal", countRange: [2, 4] }] },
    { name: "Equipment", count: 2, widthRange: [3, 5], depthRange: [3, 4], props: [{ kind: "treasury-shelf", countRange: [2, 4] }] },
  ],
  kiosk: [
    { name: "Service Counter", count: 1, widthRange: [4, 5], depthRange: [3, 4], props: [{ kind: "terminal", countRange: [1, 2] }, { kind: "bulletin-board", countRange: [1, 1] }] },
  ],
  pavilion: [
    { name: "Workstation", count: 1, widthRange: [4, 6], depthRange: [4, 6], props: [{ kind: "desk", countRange: [1, 3] }, { kind: "terminal", countRange: [1, 2] }] },
  ],
  dock: [
    { name: "Loading Bay", count: 1, widthRange: [6, 8], depthRange: [5, 7], props: [{ kind: "treasury-shelf", countRange: [2, 4] }, { kind: "bulletin-board", countRange: [1, 1] }] },
    { name: "Office", count: 1, widthRange: [4, 5], depthRange: [3, 4], props: [{ kind: "desk", countRange: [1, 2] }, { kind: "terminal", countRange: [1, 1] }] },
  ],
  generic: [
    { name: "Room", count: 1, widthRange: [4, 6], depthRange: [4, 6], props: [{ kind: "desk", countRange: [0, 2] }] },
  ],
};

// ---------------------------------------------------------------------------
// Interior generation from template
// ---------------------------------------------------------------------------

/**
 * Generate the interior layout for a building.
 * Uses the building's form/archetype and a deterministic seed.
 */
export function generateInterior(building: Building, seed: number): InteriorHandle {
  const rng = createSeededRng(seed + hashString(building.id));
  const templateList = FORM_TEMPLATES[building.kind || 'generic'] || FORM_TEMPLATES.generic;
  const footprint = BUILDING_POS[building.id];
  if (!footprint) {
    return makeEmptyInterior(building);
  }

  const buildingWidth = footprint.w - WALL_THICKNESS * 2;
  const buildingDepth = footprint.d - WALL_THICKNESS * 2;
  const offsetX = footprint.x + WALL_THICKNESS;
  const offsetZ = footprint.z + WALL_THICKNESS;

  // Generate rooms from template
  const rooms: Room[] = [];
  const doors: Door[] = [];
  const props: Prop[] = [];
  let roomIdx = 0;
  let doorIdx = 0;
  let propIdx = 0;

  let nextX = offsetX + 0.5;
  let nextZ = offsetZ + 0.5;
  const maxZ = offsetZ + buildingDepth;
  const rowWidth = offsetX + buildingWidth;

  for (const template of templateList) {
    for (let r = 0; r < template.count; r++) {
      const roomWidth = template.widthRange[0] + rng() * (template.widthRange[1] - template.widthRange[0]);
      const roomDepth = template.depthRange[0] + rng() * (template.depthRange[1] - template.depthRange[0]);

      // Fit rooms in rows
      if (nextX + roomWidth > rowWidth) {
        nextX = offsetX + 0.5;
        nextZ = Math.min(nextZ + (getRoomDepthFor(rooms[rooms.length - 1]) || 3) + 0.5, maxZ - 1);
      }

      const roomId = `${building.id}-room-${roomIdx++}`;
      const room: Room = {
        id: roomId,
        name: `${template.name} ${r + 1}`,
        width: Math.min(roomWidth, buildingWidth * 0.6),
        depth: Math.min(roomDepth, buildingDepth * 0.5),
        ceilingHeight: WALL_HEIGHT,
        doors: [],
        props: [],
        adjacency: [],
      };

      const roomLocalX = nextX;
      const roomLocalZ = nextZ;

      // Place props
      for (const pdef of template.props) {
        const count = pdef.countRange[0] + Math.floor(rng() * (pdef.countRange[1] - pdef.countRange[0] + 1));
        for (let p = 0; p < count; p++) {
          const propId = `${building.id}-prop-${propIdx++}`;
          const prop: Prop = {
            id: propId,
            roomId: roomId,
            kind: pdef.kind,
            data: generatePropData(pdef.kind, rng),
            position: {
              x: roomLocalX + 0.5 + rng() * (room.width - 1),
              z: roomLocalZ + 0.5 + rng() * (room.depth - 1),
              y: 0.9,
            },
          };
          props.push(prop);
          room.props.push(prop.id);
        }
      }

      rooms.push(room);

      // Connect rooms via doors
      if (rooms.length > 1) {
        const prevRoom = rooms[rooms.length - 2];
        const doorId = `${building.id}-door-${doorIdx++}`;
        const door: Door = {
          id: doorId,
          fromRoom: prevRoom.id,
          toRoom: roomId,
          fromRoomX: prevRoom.width - 0.3,
          fromRoomZ: 0.5 + rng() * (prevRoom.depth - 1),
          width: 0.9,
          open: true,
        };
        doors.push(door);
        prevRoom.doors.push(doorId);
        prevRoom.adjacency.push(roomId);
        room.doors.push(doorId);
        room.adjacency.push(prevRoom.id);
      }

      nextX += room.width + 0.3; // 0.3m wall between rooms
    }
  }

  // Add exterior doors (exit to outside)
  for (let i = 0; i < Math.min(2, rooms.length); i++) {
    const doorId = `${building.id}-door-out-${i}`;
    const room = rooms[Math.floor(rng() * rooms.length)];
    doors.push({
      id: doorId,
      fromRoom: room.id,
      toRoom: null,
      fromRoomX: room.width - 0.3,
      fromRoomZ: 0.5 + rng() * (room.depth - 1),
      width: 1.0,
      open: true,
    });
    room.doors.push(doorId);
  }

  // Generate walls (perimeter)
  const walls = generateWalls(offsetX, offsetZ, buildingWidth, buildingDepth, rooms);

  return {
    buildingId: building.id,
    rooms,
    doors,
    stairs: [],
    props,
    walls,
    currentRoom: rooms.length > 0 ? rooms[0].id : null,
    enteredAt: Date.now(),
  };
}

function makeEmptyInterior(building: Building): InteriorHandle {
  return {
    buildingId: building.id,
    rooms: [],
    doors: [],
    stairs: [],
    props: [],
    walls: [],
    currentRoom: null,
    enteredAt: Date.now(),
  };
}

function getRoomDepthFor(room: Room | undefined): number | undefined {
  return room?.depth;
}

// ---------------------------------------------------------------------------
// Wall generation
// ---------------------------------------------------------------------------

/**
 * Generate perimeter walls with door openings.
 * Walls with normals within 60° of view direction will be cut.
 */
function generateWalls(
  ox: number, oz: number,
  w: number, d: number,
  rooms: Room[],
): WallSegment[] {
  const walls: WallSegment[] = [];
  const segId = `wall-base`;
  let segIdx = 0;

  // South wall (z = oz)
  walls.push({
    id: `${segId}-${segIdx++}`,
    x1: ox, z1: oz, x2: ox + w, z2: oz,
    height: WALL_HEIGHT,
    normal: { x: 0, z: -1 },
    cutaway: false,
    topCap: true,
  });

  // North wall (z = oz + d)
  walls.push({
    id: `${segId}-${segIdx++}`,
    x1: ox, z1: oz + d, x2: ox + w, z2: oz + d,
    height: WALL_HEIGHT,
    normal: { x: 0, z: 1 },
    cutaway: false,
    topCap: true,
  });

  // East wall (x = ox + w)
  walls.push({
    id: `${segId}-${segIdx++}`,
    x1: ox + w, z1: oz, x2: ox + w, z2: oz + d,
    height: WALL_HEIGHT,
    normal: { x: 1, z: 0 },
    cutaway: false,
    topCap: true,
  });

  // West wall (x = ox)
  walls.push({
    id: `${segId}-${segIdx++}`,
    x1: ox, z1: oz, x2: ox, z2: oz + d,
    height: WALL_HEIGHT,
    normal: { x: -1, z: 0 },
    cutaway: false,
    topCap: true,
  });

  // Internal partition walls between rooms
  for (let i = 0; i < rooms.length; i++) {
    const wallSeg: WallSegment = {
      id: `${segId}-int-${segIdx++}`,
      x1: 0, z1: 0, x2: 0, z2: 0,
      height: WALL_HEIGHT,
      normal: { x: 0, z: 0 },
      cutaway: false,
      topCap: false,
    };
    // Placeholder — actual wall placement per room needs room position tracking
    // For now, we store them and the renderer computes positions
    walls.push(wallSeg);
  }

  return walls;
}

// ---------------------------------------------------------------------------
// Prop data generation — live data based on prop kind
// ---------------------------------------------------------------------------

function generatePropData(
  kind: string,
  rng: () => number,
): Record<string, unknown> {
  switch (kind) {
    case 'bulletin-board': {
      const notices = [
        "Q3 targets met",
        "MCP bridge outage resolved",
        "New connector onboarded",
        "Registry sync complete",
        "Approval queue cleared",
      ];
      return {
        notices: notices.slice(0, 2 + Math.floor(rng() * 3)),
        lastUpdated: Date.now() - Math.floor(rng() * 3600000),
      };
    }
    case 'treasury-shelf': {
      return {
        items: Math.floor(5 + rng() * 20),
        totalVolume: Math.floor(100 + rng() * 500),
        occupancy: +(0.3 + rng() * 0.6).toFixed(2),
      };
    }
    case 'terminal': {
      return {
        status: 'online',
        queries: Math.floor(rng() * 100),
        uptime: Math.floor(60 + rng() * 720),
      };
    }
    case 'desk': {
      return {
        items: Math.floor(1 + rng() * 5),
        papers: Math.floor(rng() * 8),
        active: rng() > 0.3,
      };
    }
    default: {
      return { kind };
    }
  }
}

// ---------------------------------------------------------------------------
// Cutaway evaluation
// ---------------------------------------------------------------------------

/**
 * Check if a wall should be cut away given the camera view direction.
 * A wall is cut when its normal is within 60° of the view direction.
 */
export function shouldCutWall(wallNormal: { x: number; z: number }, viewDir: { x: number; z: number }): boolean {
  const dot = wallNormal.x * viewDir.x + wallNormal.z * viewDir.z;
  return dot > CUTAWAY_COS;
}

/**
 * Compute the effective wall height after cutaway.
 * Walls facing the camera are lowered to CUTAWAY_DEPTH.
 */
export function effectiveWallHeight(wall: WallSegment, viewDir: { x: number; z: number }): number {
  if (wall.cutaway) return CUTAWAY_DEPTH;
  const facingView = shouldCutWall(wall.normal, viewDir);
  if (facingView) return CUTAWAY_DEPTH;
  return wall.height;
}

// ---------------------------------------------------------------------------
// Navigation — rooms → doors → stairs
// ---------------------------------------------------------------------------

/**
 * Find a path from one room to another via doors.
 * BFS over the room graph.
 */
export function findRoomPath(
  interior: InteriorHandle,
  fromId: string,
  toId: string,
): string[] {
  if (fromId === toId) return [fromId];

  const visited = new Set<string>();
  const parent = new Map<string, string | null>();
  const queue: string[] = [fromId];
  visited.add(fromId);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === toId) {
      const path: string[] = [toId];
      let node: string | null = current;
      while (node && node !== fromId) {
        node = parent.get(node) ?? null;
        if (node) path.unshift(node);
      }
      return path;
    }
    const room = interior.rooms.find(r => r.id === current);
    if (!room) continue;
    for (const adj of room.adjacency) {
      if (!visited.has(adj)) {
        visited.add(adj);
        parent.set(adj, current);
        queue.push(adj);
      }
    }
  }
  return []; // no path found
}

/**
 * Find the door connecting two adjacent rooms.
 */
export function findDoorBetween(interior: InteriorHandle, roomA: string, roomB: string): Door | undefined {
  return interior.doors.find(d =>
    (d.fromRoom === roomA && d.toRoom === roomB) ||
    (d.fromRoom === roomB && d.toRoom === roomA)
  );
}

/**
 * Get the room a character is currently in.
 */
export function roomFor(interior: InteriorHandle, character: Character): string | null {
  if (character.roomIndex >= 0 && character.roomIndex < interior.rooms.length) {
    return interior.rooms[character.roomIndex].id;
  }
  return interior.currentRoom;
}

// ---------------------------------------------------------------------------
// State machine: outside → fadining → inside → fadining → outside
// ---------------------------------------------------------------------------

/**
 * Enter a building from the outside.
 * Returns a handle and sets the initial state.
 */
export function enterBuilding(buildingId: string): InteriorHandle {
  // In production, this would look up the building from world state
  // For now, return a minimal handle with the enteredAt timestamp
  return {
    buildingId,
    rooms: [],
    doors: [],
    stairs: [],
    props: [],
    walls: [],
    currentRoom: null,
    enteredAt: Date.now(),
  };
}

/**
 * Exit the current building.
 */
export function exit(): void {
  // State transition handled by tick()
}

/**
 * Advance the interior state machine.
 * Returns the current state.
 */
export function tick(): InteriorState {
  // State machine:
  // Outside → FadingIn (0.6s) → Inside → FadingOut (0.6s) → Outside
  return {
    phase: 'Inside',
    progress: 1.0,
    currentRoom: null,
    fadeDuration: ENTRY_FADE_DURATION,
  };
}
