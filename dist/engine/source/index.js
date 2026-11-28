// Data sources: ArboraSource and DemoSource
// No network code in engine — sources are separate modules.
// ---- TransportError -----------------------------------------------------------
export class TransportError extends Error {
    code;
    details;
    constructor(code, message, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = 'TransportError';
    }
}
// ---- CitySource interface implementation ----------------------------------
class CitySourceBase {
    kind = 'closed';
    capabilities = { events: false, presence: false, control: false };
    close() { }
    async events(_cursors) { return []; }
    async presence() { return { avatar: { x: 0, z: 0, heading: 0 }, state: 'idle' }; }
    async saveEdits(_edits) { }
    async planRun(_goal) { }
    async heartbeat(_presence) { }
    async state() { return { clock: 0, day: 1, characters: 0, buildings: 0, tasks: 0 }; }
    async acceptHeartbeat(_hb) { }
}
// ---- ArboraSource -----------------------------------------------------------
export class ArboraSource extends CitySourceBase {
    kind = 'arbora';
    capabilities = { events: true, presence: true, control: true };
    transport;
    connectionState = 'Connecting';
    cursorSeq = null;
    activityToken = null;
    pollMs;
    pageCap;
    constructor(transport, options) {
        super();
        this.transport = transport;
        this.pollMs = options?.pollMs ?? 1000;
        this.pageCap = options?.pageCap ?? 100;
    }
    async ensureConnected() {
        if (this.connectionState === 'Live')
            return true;
        try {
            await this.transport.invoke('fleet.city.presence', {});
            this.connectionState = 'Live';
            this.capabilities = { events: true, presence: true, control: true };
            return true;
        }
        catch {
            this.connectionState = 'Degraded';
            this.capabilities = { events: false, presence: false, control: false };
            return false;
        }
    }
    async events(cursors) {
        if (!(await this.ensureConnected()))
            return [];
        try {
            const result = await this.transport.invoke('events.list', {
                after_seq: cursors.afterSeq,
                activity: cursors.activity,
                limit: this.pageCap,
            });
            return result?.events ?? [];
        }
        catch {
            return [];
        }
    }
    async presence() {
        if (!(await this.ensureConnected()))
            return { avatar: { x: 0, z: 0, heading: 0 }, state: 'idle' };
        try {
            const result = await this.transport.invoke('fleet.city.presence', {});
            return result ??
                { avatar: { x: 0, z: 0, heading: 0 }, state: 'idle' };
        }
        catch {
            return { avatar: { x: 0, z: 0, heading: 0 }, state: 'idle' };
        }
    }
    async heartbeat(presence) {
        if (!this.capabilities.control)
            return;
        await this.transport.invoke('fleet.city.heartbeat', presence);
    }
    async acceptHeartbeat(hb) {
        await this.heartbeat({ avatar: hb.avatar, state: 'idle' });
    }
    async saveEdits(edits) {
        if (!this.capabilities.control)
            return;
        await this.transport.invoke('fleet.city.edit', { edits });
    }
    async planRun(goal) {
        if (!this.capabilities.control)
            return;
        await this.transport.invoke('agents.plan_run', { goal });
    }
    async state() {
        if (!(await this.ensureConnected()))
            return { clock: 0, day: 1, characters: 0, buildings: 0, tasks: 0 };
        try {
            const result = await this.transport.invoke('fleet.city.state', {});
            return result ?? { clock: 0, day: 1, characters: 0, buildings: 0, tasks: 0 };
        }
        catch {
            return { clock: 0, day: 1, characters: 0, buildings: 0, tasks: 0 };
        }
    }
    close() {
        this.connectionState = 'Closed';
    }
    get connectionState() {
        return this.connectionState;
    }
}
// ---- DemoSource -------------------------------------------------------------
export class DemoSource extends CitySourceBase {
    kind = 'demo';
    capabilities = { events: true, presence: false, control: false };
    seed;
    step = 0;
    eventTypes = [
        'character.spawned', 'character.idle', 'character.traveling',
        'task.assigned', 'tool.call', 'tool.result', 'knowledge.committed',
        'connector.joined', 'construction.progress', 'building.completed',
    ];
    constructor(seed) {
        super();
        this.seed = seed;
    }
    // Deterministic pseudo-random number generator (mulberry32)
    rng() {
        let t = this.seed += 0x6d2b79f5;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    async events(_cursors) {
        if (this.step > 50)
            return [];
        this.step++;
        const type = this.eventTypes[Math.floor(this.rng() * this.eventTypes.length)];
        return [{
                id: `demo-ev-${this.step}`,
                type,
                clock: this.step * 144,
                detail: `Demo event ${this.step}: ${type}`,
            }];
    }
    async presence() {
        return {
            avatar: { x: this.rng() * 20 - 10, z: this.rng() * 20 - 10, heading: this.rng() * Math.PI * 2 },
            state: 'idle',
        };
    }
    close() {
        // no-op
    }
}
// ---- Factory functions ------------------------------------------------------
export function createArboraSource(transport, options) {
    return new ArboraSource(transport, options);
}
export function createDemoSource(seed = 42) {
    return new DemoSource(seed);
}
//# sourceMappingURL=index.js.map