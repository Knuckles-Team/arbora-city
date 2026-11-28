import type { CitySource, SourceCapabilities, SourceCursors, SourceEvent, PresenceData, CityEdit, CityStateSummary } from './types.js';
export interface ArboraTransport {
    invoke(op: string, params?: Record<string, unknown>): Promise<{
        result?: unknown;
        error?: string;
    }>;
}
export declare class TransportError extends Error {
    readonly code: string;
    readonly details?: string | undefined;
    constructor(code: string, message: string, details?: string | undefined);
}
declare class CitySourceBase implements CitySource {
    kind: SourceKind;
    capabilities: SourceCapabilities;
    close(): void;
    events(_cursors: SourceCursors): Promise<SourceEvent[]>;
    presence(): Promise<PresenceData>;
    saveEdits(_edits: CityEdit[]): Promise<void>;
    planRun(_goal: string): Promise<void>;
    heartbeat(_presence: PresenceData): Promise<void>;
    state(): Promise<CityStateSummary>;
    acceptHeartbeat(_hb: {
        avatar: {
            x: number;
            z: number;
            heading: number;
        };
    }): Promise<void>;
}
export declare class ArboraSource extends CitySourceBase {
    kind: 'arbora';
    capabilities: {
        events: boolean;
        presence: boolean;
        control: boolean;
    };
    private transport;
    private connectionState;
    private cursorSeq;
    private activityToken;
    private pollMs;
    private pageCap;
    constructor(transport: ArboraTransport, options?: {
        pollMs?: number;
        pageCap?: number;
    });
    private ensureConnected;
    events(cursors: SourceCursors): Promise<SourceEvent[]>;
    presence(): Promise<PresenceData>;
    heartbeat(presence: PresenceData): Promise<void>;
    acceptHeartbeat(hb: {
        avatar: {
            x: number;
            z: number;
            heading: number;
        };
    }): Promise<void>;
    saveEdits(edits: CityEdit[]): Promise<void>;
    planRun(goal: string): Promise<void>;
    state(): Promise<CityStateSummary>;
    close(): void;
    get connectionState(): ConnectionState;
}
export declare class DemoSource extends CitySourceBase {
    kind: 'demo';
    capabilities: {
        events: boolean;
        presence: boolean;
        control: boolean;
    };
    private seed;
    private step;
    private eventTypes;
    constructor(seed: number);
    private rng;
    events(_cursors: SourceCursors): Promise<SourceEvent[]>;
    presence(): Promise<PresenceData>;
    close(): void;
}
export declare function createArboraSource(transport: ArboraTransport, options?: {
    pollMs?: number;
    pageCap?: number;
}): CitySource;
export declare function createDemoSource(seed?: number): CitySource;
export {};
//# sourceMappingURL=index.d.ts.map