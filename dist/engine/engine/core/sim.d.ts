import { type ConnectorDef, type RoleId } from './ecosystem';
import { type Vec2 } from './layout';
import { type RoadGraph } from '../scene3d/roads';
import { type TrafficFleet } from './render3d/traffic';
import { type WaterVessel } from './waterways';
import { type FrontageSite, type RegionalMassing, type RegionalPlant } from './worldgen';
import { type LayoutOverride } from './layoutEdit';
import { type CityEvent } from './events';
import { type Prng } from './prng';
export declare const AGENT_STATES: readonly ['idle', 'tasked', 'traveling', 'working', 'committing', 'awaiting', 'sleeping'];
export type AgentState = (typeof AGENT_STATES)[number];
export declare const AGENT_TRANSITIONS: Record<AgentState, readonly AgentState[]>;
/** True when `from → to` is declared (or a no-op self transition). */
export declare function canTransition(from: AgentState, to: AgentState): boolean;
export type ActivityMode = 'quiet' | 'demo';
/** One recorded operator action, stamped with the in-game absolute time. */
export interface RecordedAction {
    kind: 'dispatch' | 'onboard' | 'approve';
    /** Monotonic in-game seconds (does not wrap at midnight). */
    ts: number;
    /** The dispatched agent id (dispatch) or connector id (onboard). */
    target?: string;
}
export interface Plot {
    x: number;
    z: number;
    buildingId: string | null;
    /** The connector reserved for this plot (registered packs). */
    reservedId: string | null;
    /** Display name of a reserved, not-yet-built plot. */
    reservedName: string | null;
    construction: {
        connectorId: string;
        progress: number;
        lastMilestone: number;
    } | null;
    access?: FrontageSite;
    /** Demand marker: ghost building showing pending demand (R101). */
    /** Zone policy override: residential/commercial/industrial/mixed (R112). */
    zone?: 'residential' | 'commercial' | 'industrial' | 'mixed';
}
export interface Task {
    id: string;
    agentId: string;
    buildingId: string;
    tool: string;
    approvalRequired: boolean;
    state: 'queued' | 'pending_approval' | 'active' | 'done' | 'failed';
    calls: number;
}
export interface Building {
    id: string;
    name: string;
    category: 'core' | 'connector';
    role: string;
    tools: string[];
    rooms: string[];
    color: number;
    kind: string;
    x: number;
    z: number;
    w: number;
    d: number;
    online: boolean;
    visits: number;
    fresh: number;
    flash: number;
    served: boolean;
    packStatus: string;
    blurb: string;
    simTools: boolean;
    /** The served tool count (R025 building-height channel), before the SIM_TOOLS fallback. */
    toolCount: number;
    door: Vec2 | null;
    /** Quarter-turn rotation in degrees (R032); 0 for the derived layout. */
    rot: number;
    /** The plot the derived layout places this building on (R032); null for core landmarks. */
    derivedPlot: number | null;
    access?: FrontageSite;
    /** Economic health score [0, 1] computed each tick (R102). */
    economicHealth?: number;
    /** Occupancy lifecycle state (R103). */
    occupancyState?: 'vacant' | 'construction' | 'new' | 'mature' | 'declining' | 'abandoned';
    /** Foot traffic visits for this building (R108). */
    footTraffic?: number;
}
declare class Character {
    id: string;
    kind: 'ai' | 'npc';
    name: string;
    role: RoleId;
    state: AgentState;
    mood: string;
    context: number;
    visible: boolean;
    /** Every v1 character is simulated (R005/R010); live presence is R023. */
    provenance: 'simulated' | 'live';
    task: Task | null;
    path: number[][];
    pathPos: number;
    /** The walk's destination point (R032 re-route); null when not walking. */
    target: Vec2 | null;
    walkPhase: number;
    facing: number;
    home: Vec2;
    homeDoor: Vec2;
    arriveHook: (() => void) | null;
    wanderTimer: number;
    workTimer: number;
    callDuration: number;
    callsLeft: number;
    retryWait: number;
    waitTimer: number;
    roomIndex: number;
    roomTimer: number;
    commitPhase: 'committing' | 'compacting' | null;
    events: {
        type: string;
        detail: string;
    }[];
    pos: Vec2;
    /** Economic mood -1 (miserable) to 1 (thriving), clamped each tick (R093). */
    economicMood: number;
    /** The plot index of the character's home (R079.2). */
    homePlot: number | null;
    /** The plot index of the character's workplace (R079.2). */
    workPlot: number | null;
    /** The building id of the character's workplace (R107). */
    workBuilding: string | null;
    constructor(entry: {
        kind: 'ai' | 'npc';
        id: string;
        role: RoleId;
    }, index: number);
    setPos(x: number, z: number): void;
    /**
     * The walk's waypoints (R032): the live road graph routes the walk when it
     * exists; a route the graph cannot provide keeps the derived grid, and a
     * walk without either end stays where it was aimed (a refused layout edit
     * never strands a character on the old route).
     */
    worldPath(toX: number, toZ: number): number[][];
    go(toX: number, toZ: number, arriveHook: (() => void) | null, mood?: string): void;
    /** R107: commute between home and work via the road graph. */
    commute(toX: number, toZ: number): void;
    moving(): boolean;
    move(dtReal: number): boolean;
    logEvent(evt: CityEvent): void;
}
/**
 * Adjust the character roster to match the economy-derived population.
 * Reads the population from the economy (R071) and spawns or removes
 * civilian characters accordingly, bounded to 200 (R092).
 */
export declare function adjustCharacterCount(prng: Prng): void;
export declare const world: {
    day: number;
    clock: number;
    /** Monotonic in-game seconds (no midnight wrap) — action-record timestamps. */
    absGameS: number;
    timeScale: number;
    /** Activity mode: quiet (default) or labelled demo (R026). */
    activity: ActivityMode;
    characters: Character[];
    buildings: Record<string, Building>;
    regionalMassing: RegionalMassing[];
    regionalPlants: RegionalPlant[];
    homes: (Vec2 & {
        access?: FrontageSite;
    })[];
    plots: Plot[];
    tasks: Task[];
    /** Operator actions recorded for the replay driver (R029), bounded. */
    actions: RecordedAction[];
    stats: {
        knowledge: number;
        toolCalls: number;
        tasksDone: number;
        incidents: number;
        approvals: number;
        dispatches: number;
    };
    firstVisit: {
        buildingId: string;
        age: number;
    } | null;
    /** The current connector catalog (from the fleet read or the snapshot). */
    connectors: ConnectorDef[];
    /**
     * Connectors the catalog outgrew past the district's plots (R002):
     * surfaced as a queued event at init — never silently dropped.
     */
    overflow: ConnectorDef[];
    /**
     * The live road graph (R032): the derived grid at boot, the overrides'
     * graph after a saved layout edit; null before the sim initializes.
     */
    roadGraph: RoadGraph | null;
    /** Ambient vehicles belong to the world, not either renderer. */
    traffic: TrafficFleet | null;
    waterFleet: WaterVessel[];
    /** District style overrides: domain → archetype (R032); empty when derived. */
    districtStyles: Record<string, string>;
    /** The stored layout override document applied to this world (R032). */
    layoutDoc: LayoutOverride | null;
    /** Human avatars maintained by the presence system (R023). */
    avatars: AvatarEntry[];
    initialized: boolean;
    /** Cached character count derived from economy (R092). */
    characterTargetCount: number;
    /** Whether the character roster needs adjusting (R092). */
    needsCharacterAdjustment: boolean;
    /** Running commercial foot traffic from employed characters (R093). */
    commercialFootTraffic: number;
    /**
     * Current first-person / enterable camera mode (CITY-INTERIORS-R004).
     * `'overview'` and `'street'` mean the orbit-control camera;
     * `'first-person'` means FPS walk mode; `'enterable'` means the
     * interior room-stage.
     */
    cameraMode: 'overview' | 'street' | 'first-person' | 'enterable';
};
/**
 * One human visitor avatar maintained by the presence system (R023).
 * Unlike sim characters, avatars are user-authored and not generated
 * by the simulation. They appear on top of the sim layer.
 */
export interface AvatarEntry {
    avatarId: string;
    position: {
        x: number;
        z: number;
    };
    heading: number;
    activity: string;
    zone: string;
    lastSeen: number;
}
/**
 * The replay window the action record is bounded to (R029): ~300 in-game
 * seconds, the fixed schedule the replay driver steps on. Older entries are
 * dropped as new ones land, so the record never grows without bound.
 */
export declare const ACTION_WINDOW_GAME_S = 300;
/** Economic mood clamp range (R093). */
export declare const ECONOMIC_MOOD_MIN = -1;
export declare const ECONOMIC_MOOD_MAX = 1;
export declare const NIGHT_START: number;
export declare const NIGHT_END: number;
export declare const isNight: (clock: number) => boolean;
/** Named behaviour constants (tests adjust the probabilities, never the logic). */
export declare const TUNING: {
    approvalChance: number;
};
/**
 * Fixed simulation sub-step (R012, amended 2026-11-25): the frame loop
 * advances the city in fixed in-game seconds bounded by this ceiling, so
 * per-step movement, scheduling and traffic integration stay inside the
 * bounds the renderer and route rules assume at any speed — at 20×
 * several sub-steps run per frame.
 */
export declare const SIM_SUBSTEP_GAME_S = 2;
/**
 * Per-frame sub-step cap: bounds per-frame simulation work. The remainder
 * accumulates across frames, so a slow frame loses and gains no in-game
 * time (R012, amended 2026-11-25).
 */
export declare const SIM_SUBSTEPS_PER_FRAME_MAX = 24;
/**
 * Pure fixed sub-step accumulator (R012, amended 2026-11-25): the frame
 * loop feeds in-game seconds (real dt × speed × timeScale) and releases
 * them as a bounded number of fixed sub-steps. `pending` carries
 * unexecuted in-game time across frames — a slow frame defers time, it
 * never loses it — and the executed total is always an exact multiple of
 * the sub-step.
 */
export declare function advanceSubSteps(pendingGameS: number, fedGameS: number, subStepGameS: number, maxPerFrame: number): {
    run: number;
    pending: number;
};
/** Inject a PRNG (tests, replay). */
export declare function setSimRandom(p: Prng): void;
/** One deterministic draw in [0, 1). */
export declare function simRandom(): number;
/** Seed the traffic stream (replay, tests). */
export declare function setTrafficSeed(seed: number): void;
/** Set the activity mode (R026): quiet is the default, demo is labelled. */
export declare function setActivity(mode: ActivityMode): void;
export declare function getActivity(): ActivityMode;
/**
 * The single guarded state change (R006): refuses illegal transitions. The
 * feed carries operator-facing wording; the raw invariant is logged, not
 * shown. Every caller honours the result — a refused transition neither
 * walks, changes mood nor emits success events, so state and behaviour
 * never diverge.
 */
export declare function transition(ch: Character, to: AgentState): boolean;
/**
 * Seed the city from a connector list (fleet read or snapshot). Served packs
 * are built and online; registered-unpublished packs reserve a named plot
 * (CITY-WORLD-R002/R008). Plots are reserved in district-domain order
 * (never catalog order) so each domain is a contiguous block of the district.
 */
export declare function initSim(connectors: ConnectorDef[]): void;
export declare function onboardConnector(connectorId: string): boolean;
/**
 * Re-path every character that is walking toward a point the new road graph
 * routes differently (R032): the walk resumes from the character's position
 * on the live graph. A route the graph cannot provide keeps the character's
 * current path — a refused or partial edit never strands anyone.
 */
export declare function rerouteCharacters(): void;
/**
 * Apply a stored layout document to the live city (R032): the world state
 * moves to the document's final state, the road graph re-derives with the
 * overrides, and every character bound to a moved building re-joins its new
 * door — a walker re-paths from where it stands, a character queued at the
 * old door steps onto the new one. Idempotent for an already-applied doc.
 */
export declare function applyLayoutEdit(doc: LayoutOverride): void;
export declare function dispatchTask(agentId?: string): boolean;
export declare function tickSim(dtGame: number, dtReal: number, dtWall?: number): void;
export declare function getCharacter(id: string): Character | undefined;
export declare function getBuilding(id: string): Building | undefined;
export declare function resetSim(): void;
export {};
//# sourceMappingURL=sim.d.ts.map