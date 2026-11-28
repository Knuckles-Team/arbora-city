export type CharacterKind = 'ai' | 'human';
export type CharacterState = 'idle' | 'tasked' | 'traveling' | 'working' | 'committing' | 'committing' | 'sleeping' | 'awaiting' | 'patrolling';
export interface CharacterDef {
    kind: CharacterKind;
    rider: string;
    name: string;
    hue: number;
    role?: string;
    isOperator?: boolean;
}
export interface Character extends CharacterDef {
    id: string;
    state: CharacterState;
    mood: string;
    context: number;
    visible: boolean;
    task: Task | null;
    path: [number, number][];
    pathPos: number;
    walkPhase: number;
    facing: number;
    home: {
        x: number;
        z: number;
    };
    homeDoor: {
        x: number;
        z: number;
    };
    arriveHook: (() => void) | null;
    wanderTimer: number;
    workTimer: number;
    callDuration: number;
    callsLeft: number;
    retryWait: number;
    waitTimer: number;
    roomIndex: number;
    roomTimer: number;
    events: EventRecord[];
    pos: {
        x: number;
        z: number;
    };
    commitPhase?: string;
}
export type BuildingCategory = 'core' | 'connector';
export interface BuildingDef {
    id: string;
    name: string;
    kind?: string;
    archetype?: string;
    color: number;
    role?: string;
    blurb?: string;
    tools?: string[];
    rooms?: string[];
    x: number;
    z: number;
    w: number;
    d: number;
    live?: boolean;
    repo?: string;
}
export interface Building extends BuildingDef {
    category: BuildingCategory;
    online: boolean;
    visits: number;
    fresh: number;
    flash: number;
    door: {
        x: number;
        z: number;
    } | null;
}
export type TaskState = 'queued' | 'pending_approval' | 'active' | 'done' | 'failed';
export interface Task {
    id: string;
    agentId: string;
    buildingId: string;
    tool: string;
    approvalRequired: boolean;
    state: TaskState;
    calls: number;
}
export interface PlotDef {
    x: number;
    z: number;
}
export interface Plot extends PlotDef {
    buildingId: string | null;
    construction: Construction | null;
}
export interface Construction {
    connectorId: string;
    progress: number;
    lastMilestone: number;
}
export interface EventRecord {
    type: string;
    character?: string;
    building?: string;
    task?: string;
    detail?: string;
    ts?: number;
    refs?: Record<string, string>;
}
export interface CityWorld {
    day: number;
    clock: number;
    timeScale: number;
    characters: Character[];
    buildings: {
        [id: string]: Building;
    };
    plots: Plot[];
    tasks: Task[];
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
}
export interface RendererRef {
    render(dt: number): void;
    focus(x: number, z: number): void;
    overview(): void;
    setSelected(hit: {
        kind: string;
        id: string;
    } | null): void;
    say(characterId: string, text: string): void;
    onResize(w: number, h: number): void;
    dispose(): void;
}
export interface CityActions {
    dispatch(): void;
    onboard(connectorId: string): void;
    focus(x: number, z: number): void;
    overview(): void;
    setSelected(hit: {
        kind: string;
        id: string;
    } | null): void;
    speed(v: number): void;
}
export type SourceKind = 'arbora' | 'demo' | 'live' | 'closed';
export type ConnectionState = 'Connecting' | 'Live' | 'Degraded' | 'Demo' | 'Closed';
export interface SourceCapabilities {
    events: boolean;
    presence: boolean;
    control: boolean;
}
export interface CitySource {
    kind: SourceKind;
    capabilities: SourceCapabilities;
    close(): void;
    events(cursors: SourceCursors): Promise<SourceEvent[]>;
    presence(): Promise<PresenceData>;
    saveEdits(edits: CityEdit[]): Promise<void>;
    planRun(goal: string): Promise<void>;
    heartbeat(presence: PresenceData): Promise<void>;
    state(): Promise<CityStateSummary>;
    acceptHeartbeat(hb: {
        avatar: {
            x: number;
            z: number;
            heading: number;
        };
    }): Promise<void>;
}
export interface SourceCursors {
    afterSeq: number | null;
    activity: string | null;
}
export interface SourceEvent {
    id: string;
    type: string;
    clock: number;
    refs?: Record<string, string>;
    detail?: string;
}
export interface PresenceData {
    avatar: {
        x: number;
        z: number;
        heading: number;
    };
    state: CharacterState;
    task?: string;
}
export interface CityEdit {
    type: string;
    params: Record<string, unknown>;
}
export interface CityStateSummary {
    clock: number;
    day: number;
    characters: number;
    buildings: number;
    tasks: number;
}
//# sourceMappingURL=types.d.ts.map