import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { type ScenePipeline } from '../../scene3d/pipeline';
import type { world as SimWorld } from '../sim';
import type { RoadGraph } from '../../scene3d/roads';
import { type RoadPathSample, type RoadsApi } from './roads';
import { sampleTrafficPose, type TrafficControl, type TrafficMotion } from './traffic';
import { createJunctionControls } from './junctionControls';
export type World = typeof SimWorld;
/** Mesh test as a type predicate (strict rules refuse the bare instanceof). */
export declare function isMesh(o: THREE.Object3D): o is THREE.Mesh;
/**
 * The default is a true regional overview: the live basin, canal bridges,
 * waterfront and civic skyline must all be visible in the first frame.  A
 * closer inspection remains one focus action or scroll away; defaulting to
 * the former tight grid shot hid the water and made the world read as a test
 * board instead of a coastal city.
 */
export declare const OVERVIEW_CAM: any;
export declare const OVERVIEW_TARGET: any;
/** Write one instance per route; a car held at a stop line shows brake lights through its own colour. */
export declare function writeTrafficInstances(traffic: {
    body: THREE.InstancedMesh;
    cabin: THREE.InstancedMesh;
}, fleet: {
    routes: readonly Parameters<typeof sampleTrafficPose>[0][];
} | null, heightAt: (x: number, z: number) => number): void;
/** Sway every canopy instance, reusing one matrix. */
export declare function swayCanopy(canopy: {
    mesh: THREE.InstancedMesh;
    originalsY: ArrayLike<number>;
    count: number;
}, clockS: number): void;
/** Move the rain; a hidden rain mesh costs nothing. Returns whether any matrix was written. */
export declare function fallRain(rain: THREE.InstancedMesh, clockS: number): boolean;
/** The day/night factor (0 = full day, 1 = full night) for one in-game clock. */
export declare function nightFactor(clock: number): number;
export interface CityScene {
    scene: THREE.Scene;
    renderer: THREE.WebGLRenderer;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    /** The shared pipeline the render loop drives (tiers, sun, composer). */
    pipeline: ScenePipeline;
    groundHeight: (x: number, z: number) => number;
    /** The road layer (R032): rebuilds for the saved layout edit's graph. */
    roads: RoadsApi;
    /** Day/night + ambient animation for one frame at the supplied scene clock. */
    updateEnvironment(clockS: number, dtReal: number): void;
    /** True once the WebGL context was lost — the page has fallen back to 2D. */
    isLost(): boolean;
    onResize(width: number, height: number): void;
    /** Move the camera into the generated room stage for one building. */
    enterInterior(buildingId: string): void;
    /** Restore the exterior camera after leaving the room stage. */
    exitInterior(): void;
    dispose(): void;
    /** Set low-tier mode: skip wind, rain, and extra light updates (R052/R053). */
    setLowTier(low: boolean): void;
    /** Toggle rain visibility (R053). */
    setRainVisible(visible: boolean): void;
}
/** The per-frame handles of the static city geometry (ambient animation). */
export interface CityCore {
    /** House window materials (the night ambience). */
    houseWindows: THREE.MeshStandardMaterial[];
    houses: readonly {
        x: number;
        z: number;
    }[];
    groundHeight: (x: number, z: number) => number;
    /** Streetlamp glow sprites (the night ambience). */
    lampGlowMaterial: THREE.MeshBasicMaterial;
    /**
     * Batched vessels use the harbour as playable scenery: cargo, fishing,
     * yachts, kayaks and personal watercraft share three instanced meshes.
     */
    watercraft: {
        hull: THREE.InstancedMesh;
        cabin: THREE.InstancedMesh;
        mast: THREE.InstancedMesh;
    };
    /** Distant aircraft that give the skyline a living scale reference. */
    aircraft: THREE.Group[];
    /** Pooled car instances that circulate on sampled routes from the live road graph. */
    traffic: {
        body: THREE.InstancedMesh;
        cabin: THREE.InstancedMesh;
        routes: {
            points: RoadPathSample[];
            distances: number[];
            length: number;
            laneOffset: number;
            phase: number;
            speed: number;
            controls: TrafficControl[];
            motion: TrafficMotion;
        }[];
    };
    /** Regional vegetation canopies: instanced mesh + per-instance original Y for wind sway (R052, R053). */
    canopySway: {
        mesh: THREE.InstancedMesh;
        originalsY: number[];
        count: number;
    } | null;
    /** Rain drop instances for atmospheric weather (R053). */
    rainDrops: THREE.InstancedMesh | null;
    /** Low-tier: skip per-frame animation when budget is tight (R052/R053). */
    lowTier: boolean;
    junctionControls: ReturnType<typeof createJunctionControls>;
    /** The road layer (R032): rebuilds for a new road graph, disposes with the scene. */
    roads: RoadsApi;
}
/**
 * The static city geometry (R014/R028/R031): ground, roads, crosswalks,
 * water, shore, pier, ships, houses, parks and streetlamps, all kit-built
 * with the shared trim sheet as their authored base-colour map (R012.2),
 * added to the scene they are handed. `createCityScene` composes it with
 * the pipeline, the sky domes and the day/night cycle; the performance
 * test (R028) measures its real triangles, draw calls and texture memory
 * with a bare `THREE.Scene` — no WebGL renderer required.
 */
export declare function buildCityCore(scene: THREE.Scene, graph?: RoadGraph, layoutWorld?: Pick<World, 'buildings' | 'plots' | 'homes' | 'regionalMassing'> & Partial<Pick<World, 'waterFleet' | 'regionalPlants'>>): CityCore;
export interface CitySceneOptions {
    /** Called once when the WebGL context is lost; the page overlays the 2D schematic. */
    onContextLost: () => void;
    /**
     * Called when a lost context is restored by the browser (R015): the page
     * resumes this renderer and drops the schematic — the fallback is not a
     * one-way door.
     */
    onContextRestored?: () => void;
}
export declare function createCityScene(container: HTMLElement, world: World, opts: CitySceneOptions): CityScene;
//# sourceMappingURL=scene.d.ts.map