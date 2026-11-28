/**
 * Building rendering: procedural buildings with PBR materials.
 *
 * Seven core landmarks (gate, vault, works, tower, kiosk, pavilion, dock).
 * Connector buildings from fleet catalog with archetype props.
 * Economic health visual channel (color tint, roughness).
 * Window emissive based on occupancy.
 * Interior cutaway rendering (walls with normal within 60° of view are cut).
 */
import { Vec3, Building, Character } from "../types.js";
import { NodeMaterial } from "./scene.js";
interface BuildingEntry {
    group: unknown;
    body: unknown;
    mats: NodeMaterial[];
    sign: unknown;
    height: number;
    landmark?: boolean;
    userData?: Record<string, unknown>;
}
/**
 * Generate a facade canvas texture for a building.
 * Window grid + accent band + door.
 */
export declare function generateFacadeTexture(color: number): {
    map: HTMLCanvasElement;
    emissiveMap: HTMLCanvasElement;
};
/**
 * Generate a nameplate sprite texture for a building.
 */
export declare function generateNameplate(name: string, color: number, live?: boolean): HTMLCanvasElement;
/**
 * Create landmark-specific geometry for the 7 core components.
 * Each has a distinct silhouette (gate arch, hex vault, etc.).
 */
export declare function buildLandmarkGeometry(building: Building): {
    primitives: Array<{
        type: "box" | "cylinder" | "sphere" | "cone" | "torus" | "plane";
        position: Vec3;
        rotation: Vec3;
        scale: Vec3;
        material: NodeMaterial;
    }>;
    height: number;
    interactive: boolean;
};
/**
 * Add archetype-specific props to a connector building.
 * Props represent the connector's function visually.
 */
export declare function addArchetypeProps(archetype: string, building: Building, height: number): {
    primitives: unknown[];
    interactive: boolean;
};
/**
 * Map economic health (0..1) to color tint and roughness.
 * Healthy: bright, smooth. Degraded: dark, rough.
 */
export declare function healthToMaterial(health: number): {
    tint: number;
    roughness: number;
};
/**
 * Compute whether a wall face should be cut away in interior view.
 * A wall is cut when its normal is within 60° of the view direction.
 *
 * cos(60°) = 0.5, so dot(normal, view) > 0.5 means cut.
 */
export declare function shouldCutWall(wallNormal: Vec3, viewDir: Vec3): boolean;
/**
 * Cutaway depth: 1.0m from the wall surface.
 */
export declare const CUTAWAY_DEPTH = 1;
/**
 * Wall panel dimensions (interior kit).
 */
export declare const WALL_HEIGHT = 3.2;
export declare const WALL_THICKNESS = 0.2;
export declare const WALL_TOP_CAP = 0.06;
/**
 * Compute window emissive intensity based on building occupancy and night factor.
 * Occupied rooms have lit windows; unoccupied are dark.
 */
export declare function windowEmissiveIntensity(nightFactor: number, occupancyRatio: number): number;
/**
 * Register a building entry in the renderer.
 */
export declare function registerBuilding(id: string, entry: BuildingEntry): void;
/**
 * Get the renderer entry for a building.
 */
export declare function getBuildingEntry(id: string): BuildingEntry | undefined;
/**
 * Remove a building entry (for disposal).
 */
export declare function unregisterBuilding(id: string): void;
/**
 * Update all building visual states each frame.
 */
export declare function tickBuildings(buildings: Record<string, Building>, nightFactor: number, characters: Character[], timeAcc: number): void;
export {};
//# sourceMappingURL=buildings.d.ts.map