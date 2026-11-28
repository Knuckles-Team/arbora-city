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
import type { Building, Character } from './types.js';
/** Wall panel height — 3.2 m */
export declare const WALL_HEIGHT = 3.2;
/** Wall panel thickness — 0.2 m */
export declare const WALL_THICKNESS = 0.2;
/** Top cap thickness — 0.06 m */
export declare const WALL_TOP_CAP = 0.06;
/** Cutaway threshold: dot(normal, view) > 0.5 → cut */
export declare const CUTAWAY_COS = 0.5;
/** Cutaway depth — 1.0 m from wall surface */
export declare const CUTAWAY_DEPTH = 1;
export interface Room {
    id: string;
    name: string;
    width: number;
    depth: number;
    ceilingHeight: number;
    doors: DoorId[];
    props: PropId[];
    adjacency: string[];
}
export interface Door {
    id: DoorId;
    fromRoom: string;
    toRoom: string | null;
    fromRoomX: number;
    fromRoomZ: number;
    width: number;
    open: boolean;
}
export interface Stair {
    id: string;
    roomFrom: string;
    roomTo: string | null;
    x: number;
    z: number;
    riserHeight: number;
}
export interface Prop {
    id: PropId;
    roomId: string;
    kind: string;
    data?: Record<string, unknown>;
    position: {
        x: number;
        z: number;
        y: number;
    };
}
export interface WallSegment {
    id: string;
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    height: number;
    normal: {
        x: number;
        z: number;
    };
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
    enteredAt: number;
}
export type InteriorPhase = 'Outside' | 'FadingIn' | 'Inside' | 'FadingOut';
export interface InteriorState {
    phase: InteriorPhase;
    progress: number;
    currentRoom: string | null;
    fadeDuration: number;
}
/**
 * Generate the interior layout for a building.
 * Uses the building's form/archetype and a deterministic seed.
 */
export declare function generateInterior(building: Building, seed: number): InteriorHandle;
/**
 * Check if a wall should be cut away given the camera view direction.
 * A wall is cut when its normal is within 60° of the view direction.
 */
export declare function shouldCutWall(wallNormal: {
    x: number;
    z: number;
}, viewDir: {
    x: number;
    z: number;
}): boolean;
/**
 * Compute the effective wall height after cutaway.
 * Walls facing the camera are lowered to CUTAWAY_DEPTH.
 */
export declare function effectiveWallHeight(wall: WallSegment, viewDir: {
    x: number;
    z: number;
}): number;
/**
 * Find a path from one room to another via doors.
 * BFS over the room graph.
 */
export declare function findRoomPath(interior: InteriorHandle, fromId: string, toId: string): string[];
/**
 * Find the door connecting two adjacent rooms.
 */
export declare function findDoorBetween(interior: InteriorHandle, roomA: string, roomB: string): Door | undefined;
/**
 * Get the room a character is currently in.
 */
export declare function roomFor(interior: InteriorHandle, character: Character): string | null;
/**
 * Enter a building from the outside.
 * Returns a handle and sets the initial state.
 */
export declare function enterBuilding(buildingId: string): InteriorHandle;
/**
 * Exit the current building.
 */
export declare function exit(): void;
/**
 * Advance the interior state machine by dt seconds.
 * Returns the current state.
 */
export declare function tick(dt: number): InteriorState;
//# sourceMappingURL=interiors.d.ts.map