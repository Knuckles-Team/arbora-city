/**
 * Modular interior kit — building internal representation.
 *
 * Each enterable building carries rooms, walls, doors, stairs, and props.
 * Templates define interior structure per building kind.  Walls support
 * a cutaway mode: walls whose normal is within 60° of the view direction
 * are cut at 1.0 m height, exposing the interior.
 *
 * Deterministic generation from seed ensures identical interiors across
 * sessions.  The interior entry state machine handles transition between
 * Outside, FadingIn, Inside, and FadingOut.
 *
 * @see specs/interiors/spec.md
 */

// ---- Types ----------------------------------------------------------------

export type InteriorState = "Outside" | "FadingIn" | "Inside" | "FadingOut";

export interface InteriorHandle {
  buildingId: string;
  rooms: Room[];
  walls: Wall[];
  doors: Door[];
  stairs: Stair[];
  props: Prop[];
  state: InteriorState;
  transitionProgress: number;  // 0 → 1 (fade in), 1 → 0 (fade out)
}

export interface Room {
  id: string;
  name: string;
  tool?: string;          // for connector buildings, derived from tool
  size: { x: number; z: number };
  parentRoomId: string | null;
  connections: string[];   // room ids this room connects to via doors
  props: string[];         // prop ids placed in this room
}

export interface Wall {
  id: string;
  roomId: string;
  // Wall segment endpoints (2D, inside room space)
  ax: number; ay: number;
  bx: number; by: number;
  thickness: number;       // 0.2 m
  height: number;          // 3.2 m
  topCap: number;          // 0.06 m
  normalX: number; normalZ: number;  // outward normal
  cutaway: boolean;        // true when view angle within 60°
  cutHeight: number;       // 1.0 m when cut away
}

export interface Door {
  id: string;
  fromRoomId: string;
  toRoomId: string | null;  // null = exit to exterior
  ax: number; ay: number;
  bx: number; by: number;
  width: number;             // 0.9 m standard door width
  locked: boolean;
}

export interface Stair {
  id: string;
  fromRoomId: string;
  toFloor: number;
  position: { x: number; z: number };
  steps: number;
}

export interface Prop {
  id: string;
  roomId: string;
  type: string;              // "bulletin-board" | "treasury-shelf" | ...
  position: { x: number; z: number };
  data?: Record<string, unknown>;  // live data binding
}

// ---- Deterministic seeded PRNG (mulberry32) --------------------------------

function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Seeded hash from string -----------------------------------------------

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

// ---- Wall constants --------------------------------------------------------

const WALL_HEIGHT = 3.2;        // metres
const WALL_THICKNESS = 0.2;     // metres
const TOP_CAP = 0.06;           // metres
const CUTAWAY_ANGLE = 60;       // degrees
const CUTAWAY_HEIGHT = 1.0;     // metres at which walls are cut
const DOOR_WIDTH = 0.9;         // metres

/**
 * Compute the dot-product-based cutaway flag for a wall given a view direction.
 * Walls whose normal is within CUTAWAY_ANGLE degrees of the view direction
 * are marked cutaway and exposed at CUTAWAY_HEIGHT.
 */
function wallCutaway(normalX: number, normalZ: number, viewDirX: number, viewDirZ: number): { cutaway: boolean; cutHeight: number } {
  const lenN = Math.hypot(normalX, normalZ) || 1;
  const lenV = Math.hypot(viewDirX, viewDirZ) || 1;
  const dot = (normalX * viewDirX + normalZ * viewDirZ) / (lenN * lenV);
  const angleDeg = Math.acos(Math.max(-1, Math.min(1, dot))) * (180 / Math.PI);
  return {
    cutaway: angleDeg <= CUTAWAY_ANGLE,
    cutHeight: angleDeg <= CUTAWAY_ANGLE ? CUTAWAY_HEIGHT : WALL_HEIGHT,
  };
}

// ---- Interior templates per building kind ----------------------------------

interface InteriorTemplate {
  kind: string;
  build(r: () => number): {
    rooms: Room[];
    walls: Wall[];
    doors: Door[];
    stairs: Stair[];
    props: Prop[];
  };
}

/**
 * Build a room from a center point and half-extents, returning walls and doors.
 */
function roomDef(
  room: Room,
  rng: () => number,
): { walls: Wall[]; doors: Door[] } {
  const hw = room.size.x / 2;
  const hd = room.size.z / 2;
  const walls: Wall[] = [];
  const doors: Door[] = [];

  // Four walls (CCW: south, west, north, east — looking from above, z is forward)
  const segments = [
    { ax: -hw, ay: -hd, bx: hw, by: -hd, nx: 0, nz: 1 },   // south wall (normal: -z)
    { ax: -hw, ay: -hd, bx: -hw, by: hd, nx: 1, nz: 0 },   // west wall (normal: +x)
    { ax: hw, ay: -hd, bx: -hw, by: -hd, nx: 0, nz: -1 },  // north wall (normal: +z)
    { ax: -hw, ay: hd, bx: hw, by: hd, nx: -1, nz: 0 },    // east wall (normal: -x)
  ];

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const wallId = `${room.id}-wall-${i}`;
    walls.push({
      id: wallId,
      roomId: room.id,
      ax: seg.ax, ay: seg.ay,
      bx: seg.bx, by: seg.by,
      thickness: WALL_THICKNESS,
      height: WALL_HEIGHT,
      topCap: TOP_CAP,
      normalX: seg.nx,
      normalZ: seg.nz,
      cutaway: false,
      cutHeight: WALL_HEIGHT,
    });
  }

  // Create doors between this room and its connected rooms
  for (const connId of room.connections) {
    // Place door at a random position along the shared wall
    const sharedSide = rng();
    const doorOffset = -hw + sharedSide * (2 * hw - DOOR_WIDTH);
    const doorId = `${room.id}-door-${connId}`;

    doors.push({
      id: doorId,
      fromRoomId: room.id,
      toRoomId: connId,
      ax: doorOffset, ay: -hd,
      bx: doorOffset + DOOR_WIDTH, ay: -hd,
      width: DOOR_WIDTH,
      locked: rng() < 0.1, // 10% chance locked for flavour
    });

    doors.push({
      id: `${connId}-door-${room.id}`,
      fromRoomId: connId,
      toRoomId: room.id,
      ax: doorOffset, ay: hd,
      bx: doorOffset + DOOR_WIDTH, ay: hd,
      width: DOOR_WIDTH,
      locked: false,
    });
  }

  return { walls, doors };
}

// ---- Template: Police HQ (justice) ----------------------------------------

const POLICE_HQ_TEMPLATE: InteriorTemplate = {
  kind: "police-hq",
  build(r: () => number) {
    const rooms: Room[] = [];
    const allWalls: Wall[] = [];
    const allDoors: Door[] = [];

    const cells = [
      { id: "lobby", name: "Reception Lobby", size: { x: 4, z: 3 } },
      { id: "cells", name: "Holding Cells", size: { x: 3, z: 3 } },
      { id: "office", name: "Officer Office", size: { x: 3, z: 3 } },
      { id: "evidence", name: "Evidence Locker", size: { x: 2, z: 2 } },
      { id: "comms", name: "Comms Room", size: { x: 2, z: 2 } },
    ];

    for (const cd of cells) {
      const room: Room = {
        id: cd.id,
        name: cd.name,
        size: cd.size,
        parentRoomId: cd.id === "lobby" ? null : "lobby",
        connections: [],
        props: [],
      };
      rooms.push(room);
    }

    // Connect: cells, office, evidence, comms → lobby
    rooms[1].connections.push("lobby");
    rooms[2].connections.push("lobby");
    rooms[3].connections.push("lobby");
    rooms[4].connections.push("cells"); // comms inside cells area

    for (const room of rooms) {
      const { walls, doors } = roomDef(room, r);
      allWalls.push(...walls);
      allDoors.push(...doors);
    }

    // Stairs to mezzanine level
    const stairs: Stair[] = [{
      id: "stairs-main",
      fromRoomId: "lobby",
      toFloor: 1,
      position: { x: 2.5, z: 1.5 },
      steps: 16,
    }];

    // Props
    const props: Prop[] = [
      {
        id: "bulletin-board-1",
        roomId: "lobby",
        type: "bulletin-board",
        position: { x: -1.5, z: -1.2 },
        data: {
          title: "Wanted",
          items: [
            { title: "Wanted for code smuggling", hue: 0.85 },
            { title: "Unauthorised MCP access", hue: 0.3 },
          ],
        },
      },
      {
        id: "evidence-shelf-1",
        roomId: "evidence",
        type: "treasury-shelf",
        position: { x: 0, z: 0 },
        data: {
          shelves: 3,
          items: ["contraband-array.bin", "incident-report-47.pdf", "wiretap-log.csv"],
        },
      },
    ];

    return { rooms, walls: allWalls, doors: allDoors, stairs, props };
  },
};

// ---- Template: Treasury / Ledger ------------------------------------------

const TREASURY_TEMPLATE: InteriorTemplate = {
  kind: "treasury",
  build(r: () => number) {
    const rooms: Room[] = [];
    const allWalls: Wall[] = [];
    const allDoors: Door[] = [];

    const sections = [
      { id: "vault", name: "Vault Chamber", size: { x: 5, z: 4 } },
      { id: "counting", name: "Counting Room", size: { x: 3, z: 3 } },
      { id: "records", name: "Ledger Records", size: { x: 3, z: 3 } },
      { id: "office", name: "Treasurer Office", size: { x: 2, z: 2 } },
    ];

    for (const sd of sections) {
      rooms.push({
        id: sd.id,
        name: sd.name,
        size: sd.size,
        parentRoomId: sd.id === "counting" ? null : "counting",
        connections: [],
        props: [],
      });
    }

    rooms[1].connections.push("vault");
    rooms[1].connections.push("records");
    rooms[2].connections.push("counting");
    rooms[3].connections.push("counting");

    for (const room of rooms) {
      const { walls, doors } = roomDef(room, r);
      allWalls.push(...walls);
      allDoors.push(...doors);
    }

    const stairs: Stair[] = [{
      id: "stairs-vault",
      fromRoomId: "vault",
      toFloor: 1,
      position: { x: 0, z: 0 },
      steps: 12,
    }];

    const props: Prop[] = [
      {
        id: "treasury-shelf-1",
        roomId: "records",
        type: "treasury-shelf",
        position: { x: 0, z: 0 },
        data: {
          shelves: 5,
          items: ["ledger-q1.json", "ledger-q2.json", "audit-2025.pdf", "revenue.csv"],
        },
      },
      {
        id: "bulletin-board-1",
        roomId: "counting",
        type: "bulletin-board",
        position: { x: 0, z: -1.2 },
        data: {
          title: "Audit Schedule",
          items: [
            { title: "Q4 audit — due Dec 15", hue: 0.6 },
            { title: "Revenue review", hue: 0.15 },
          ],
        },
      },
    ];

    return { rooms, walls: allWalls, doors: allDoors, stairs, props };
  },
};

// ---- Template: Medulla / Vault (knowledge) --------------------------------

const MEDULLA_TEMPLATE: InteriorTemplate = {
  kind: "vault",
  build(r: () => number) {
    const rooms: Room[] = [];
    const allWalls: Wall[] = [];
    const allDoors: Door[] = [];

    const zones = [
      { id: "entrance", name: "Entrance Hall", size: { x: 3, z: 2 } },
      { id: "graph", name: "Graph Core", size: { x: 4, z: 3 } },
      { id: "rdf", name: "RDF Store", size: { x: 2, z: 2 } },
      { id: "vectors", name: "Vector Index", size: { x: 2, z: 2 } },
      { id: "blobs", name: "Blob Storage", size: { x: 2, z: 2 } },
      { id: "provenance", name: "Provenance Log", size: { x: 2, z: 1.5 } },
    ];

    for (const zd of zones) {
      rooms.push({
        id: zd.id,
        name: zd.name,
        size: zd.size,
        parentRoomId: zd.id === "entrance" ? null : "entrance",
        connections: [],
        props: [],
      });
    }

    rooms[1].connections.push("entrance");
    rooms[2].connections.push("graph");
    rooms[3].connections.push("graph");
    rooms[4].connections.push("graph");
    rooms[5].connections.push("graph");

    for (const room of rooms) {
      const { walls, doors } = roomDef(room, r);
      allWalls.push(...walls);
      allDoors.push(...doors);
    }

    const props: Prop[] = [
      {
        id: "bulletin-board-1",
        roomId: "entrance",
        type: "bulletin-board",
        position: { x: 0, z: -0.8 },
        data: {
          title: "Knowledge Sync Status",
          items: [
            { title: "Graph sync: current", hue: 0.3 },
            { title: "Vector index: updating", hue: 0.8 },
          ],
        },
      },
      {
        id: "treasury-shelf-1",
        roomId: "provenance",
        type: "treasury-shelf",
        position: { x: 0, z: 0 },
        data: {
          shelves: 4,
          items: ["provenance-001.json", "provenance-002.json", "chain-of-custody.pdf"],
        },
      },
    ];

    return { rooms, walls: allWalls, doors: allDoors, stairs: [], props };
  },
};

// ---- Template: Generic connector (derived from tools) ---------------------

const CONNECTOR_TEMPLATE: InteriorTemplate = {
  kind: "connector",
  build(_r: () => number) {
    // This is not used directly; connectors get rooms derived from their
    // tool list by the sim layer.  Provide a minimal fallback room.
    return {
      rooms: [{
        id: "main",
        name: "Main Terminal",
        size: { x: 3, z: 3 },
        parentRoomId: null,
        connections: [],
        props: [],
      }],
      walls: [],
      doors: [],
      stairs: [],
      props: [],
    };
  },
};

// ---- Template registry -----------------------------------------------------

const TEMPLATES: Record<string, InteriorTemplate> = {
  "police-hq": POLICE_HQ_TEMPLATE,
  "treasury": TREASURY_TEMPLATE,
  "vault": MEDULLA_TEMPLATE,
  "gate": MEDULLA_TEMPLATE,       // gate buildings use vault-like interiors
  "connector": CONNECTOR_TEMPLATE,
};

// ---- Deterministic interior generation from seed --------------------------

/**
 * Generate a complete interior from a building definition and a seed.
 *
 * Uses the building's archetype/kind to select a template, then
 * instantiates rooms, walls, doors, stairs, and props deterministically.
 *
 * @param buildingDef — the building definition.
 * @param seed — numeric seed for deterministic generation.
 * @returns the complete interior.
 */
function generateInterior(buildingDef: { id: string; kind?: string; archetype?: string; name: string; tools?: string[] }, seed: number): InteriorHandle {
  const rng = mulberry32(seed);

  // Select template by kind or archetype
  const templateKey = (buildingDef.kind || buildingDef.archetype || "")
    .split("-")[0]; // take first segment
  const template = TEMPLATES[templateKey] || TEMPLATES["vault"];

  const built = template.build(rng);

  // For connector buildings, derive rooms from tools
  if (templateKey === "connector" && buildingDef.tools && buildingDef.tools.length > 0) {
    const rooms: Room[] = [];
    const walls: Wall[] = [];
    const doors: Door[] = [];
    const props: Prop[] = [];

    const tool = buildingDef.tools[0];
    rooms.push({
      id: `${buildingDef.id}-main`,
      name: `${buildingDef.name} Terminal`,
      tool,
      size: { x: 4, z: 3 },
      parentRoomId: null,
      connections: [],
      props: [],
    });

    const { walls: sw, doors: sd } = roomDef(rooms[0], rng);
    walls.push(...sw);
    doors.push(...sd);

    // Add a bulletin-board prop showing live data
    props.push({
      id: `${buildingDef.id}-bulletin`,
      roomId: rooms[0].id,
      type: "bulletin-board",
      position: { x: -1.2, z: -1 },
      data: {
        title: `${buildingDef.name} Status`,
        items: [
          { title: `${tool} available`, hue: 0.3 },
          { title: `repo: ${buildingDef.id}`, hue: 0.6 },
        ],
      },
    });

    return {
      buildingId: buildingDef.id,
      rooms,
      walls,
      doors,
      stairs: [],
      props,
      state: "Outside" as InteriorState,
      transitionProgress: 0,
    };
  }

  // For core buildings, override rooms from the building definition if available
  if (buildingDef.tools && templateKey !== "connector") {
    for (const tool of buildingDef.tools) {
      const existing = built.rooms.find(r => r.tool === tool);
      if (existing) continue;
      // Add a room for each tool not already present
      const idx = built.rooms.length;
      built.rooms.push({
        id: `${buildingDef.id}-tool-${idx}`,
        name: tool.split(".").pop() || tool,
        tool,
        size: { x: 2.5, z: 2 },
        parentRoomId: built.rooms[0]?.id || null,
        connections: [built.rooms[0]?.id || null] as [string],
        props: [],
      });
      const { walls: sw, doors: sd } = roomDef(built.rooms[built.rooms.length - 1], rng);
      built.walls.push(...sw);
      built.doors.push(...sd);
    }
  }

  return {
    buildingId: buildingDef.id,
    rooms: built.rooms,
    walls: built.walls,
    doors: built.doors,
    stairs: built.stairs,
    props: built.props,
    state: "Outside" as InteriorState,
    transitionProgress: 0,
  };
}

// ---- Interior entry state machine ------------------------------------------

const FADE_SPEED = 0.8; // transition units per second (0–1 scale)

/**
 * Enter a building, triggering the FadingIn → Inside transition.
 *
 * @param buildingId — the building to enter.
 * @param buildingDef — full building definition for template lookup.
 * @param seed — deterministic seed (defaults to building id hash).
 * @returns the interior handle in FadingIn state.
 *
 * @caption interior-enter — Transitioning into the building; interior fades in.
 *   See accessibility captions.
 */
export function enterBuilding(buildingId: string, buildingDef: { id: string; kind?: string; archetype?: string; name: string; tools?: string[] }, seed?: number): InteriorHandle {
  const effectiveSeed = seed ?? hashString(buildingId);
  const interior = generateInterior(buildingDef, effectiveSeed);
  interior.state = "FadingIn";
  interior.transitionProgress = 0;
  return interior;
}

/**
 * Exit the current building, triggering Inside → FadingOut → Outside.
 *
 * @param handle — the current interior handle.
 * @returns the same handle in Outside state with progress reset.
 */
export function exit(handle: InteriorHandle): InteriorHandle {
  if (handle.state !== "Inside") {
    // Allow exit from FadingIn (cancel)
    handle.state = "FadingOut";
    handle.transitionProgress = 0;
  } else {
    handle.state = "FadingOut";
    handle.transitionProgress = 1; // start from fully inside
  }
  return handle;
}

/**
 * Tick the interior entry state machine.
 *
 * Advances the transition progress and updates the state.
 *
 * @param handle — the current interior handle.
 * @param dt — real seconds since last tick.
 * @returns the current interior state.
 */
export function tick(handle: InteriorHandle, dt: number): InteriorState {
  switch (handle.state) {
    case "FadingIn": {
      handle.transitionProgress = Math.min(1, handle.transitionProgress + FADE_SPEED * dt);
      if (handle.transitionProgress >= 1) {
        handle.state = "Inside";
        handle.transitionProgress = 1;
      }
      break;
    }
    case "FadingOut": {
      handle.transitionProgress = Math.max(0, handle.transitionProgress - FADE_SPEED * dt);
      if (handle.transitionProgress <= 0) {
        handle.state = "Outside";
        handle.transitionProgress = 0;
      }
      break;
    }
    case "Inside":
    case "Outside":
      break;
  }
  return handle.state;
}

// ---- Navigation helpers ---------------------------------------------------

/**
 * Find all rooms accessible from a given room (BFS through doors).
 *
 * @param handle — the interior handle.
 * @param fromRoomId — starting room id.
 * @returns list of reachable room ids.
 */
export function navigableRooms(handle: InteriorHandle, fromRoomId: string): string[] {
  const visited = new Set<string>();
  const queue: string[] = [fromRoomId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    const room = handle.rooms.find(r => r.id === current);
    if (!room) continue;

    for (const connId of room.connections) {
      if (!visited.has(connId)) {
        queue.push(connId);
      }
    }
  }

  return Array.from(visited);
}

/**
 * Find the door from one room to another.
 *
 * @param handle — the interior handle.
 * @param fromRoomId — source room.
 * @param toRoomId — destination room.
 * @returns the door, or undefined if none exists.
 */
export function doorBetween(handle: InteriorHandle, fromRoomId: string, toRoomId: string): Door | undefined {
  return handle.doors.find(
    d => d.fromRoomId === fromRoomId && d.toRoomId === toRoomId && !d.locked,
  );
}

/**
 * Get the current room the player is in, based on position.
 * Uses simple point-in-room test (box containment).
 *
 * @param handle — the interior handle.
 * @param x — player x position (local to room space).
 * @param z — player z position (local to room space).
 * @returns the room id, or null.
 */
export function roomAtPosition(handle: InteriorHandle, x: number, z: number): Room | undefined {
  for (const room of handle.rooms) {
    const hw = room.size.x / 2;
    const hd = room.size.z / 2;
    if (
      x >= -hw && x <= hw &&
      z >= -hd && z <= hd
    ) {
      return room;
    }
  }
  return undefined;
}

// ---- Wall update (cutaway based on view direction) -------------------------

/**
 * Update all wall cutaway flags given the camera/view direction.
 *
 * @param handle — the interior handle.
 * @param viewDirX — view direction x component (normalised).
 * @param viewDirZ — view direction z component (normalised).
 */
export function updateCutaways(handle: InteriorHandle, viewDirX: number, viewDirZ: number): void {
  for (const wall of handle.walls) {
    const { cutaway, cutHeight } = wallCutaway(
      wall.normalX, wall.normalZ,
      viewDirX, viewDirZ,
    );
    wall.cutaway = cutaway;
    wall.cutHeight = cutHeight;
  }
}

// ---- Prop data binding -----------------------------------------------------

/**
 * Bind live data to a prop by id.
 *
 * @param handle — the interior handle.
 * @param propId — the prop id to update.
 * @param data — new data to merge.
 */
export function updatePropData(handle: InteriorHandle, propId: string, data: Record<string, unknown>): void {
  const prop = handle.props.find(p => p.id === propId);
  if (prop) {
    prop.data = { ...prop.data, ...data };
  }
}

/**
 * Get all props of a given type in a room.
 *
 * @param handle — the interior handle.
 * @param roomId — room id.
 * @param type — prop type filter.
 * @returns matching props.
 */
export function propsInRoom(handle: InteriorHandle, roomId: string, type: string): Prop[] {
  return handle.props.filter(p => p.roomId === roomId && p.type === type);
}

/**
 * Get all props in a room.
 *
 * @param handle — the interior handle.
 * @param roomId — room id.
 * @returns all props in the room.
 */
export function allPropsInRoom(handle: InteriorHandle, roomId: string): Prop[] {
  return handle.props.filter(p => p.roomId === roomId);
}

// ---- Public exports for module-level state --------------------------------

export const interiors: Map<string, InteriorHandle> = new Map();

/**
 * Get the current active interior handle for a building.
 *
 * @param buildingId — the building id.
 * @returns the handle or undefined.
 */
export function getInterior(buildingId: string): InteriorHandle | undefined {
  return interiors.get(buildingId);
}

/**
 * Show the interior for a building.  Creates or refreshes the handle.
 *
 * @param buildingId — the building id.
 * @param buildingDef — the building definition.
 * @param seed — optional seed.
 * @returns the interior handle.
 */
export function show(buildingId: string, buildingDef: { id: string; kind?: string; archetype?: string; name: string; tools?: string[] }, seed?: number): InteriorHandle {
  let handle = getInterior(buildingId);
  if (!handle) {
    handle = enterBuilding(buildingId, buildingDef, seed);
    interiors.set(buildingId, handle);
  } else {
    handle = enterBuilding(buildingId, buildingDef, seed);
  }
  return handle;
}

/**
 * Hide the interior and clear the handle.
 *
 * @param buildingId — the building id.
 */
export function hide(buildingId: string): void {
  interiors.delete(buildingId);
}
