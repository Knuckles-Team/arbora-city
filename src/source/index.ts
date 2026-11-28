// Data sources: ArboraSource and DemoSource
// No network code in engine — sources are separate modules.

import type { CitySource, SourceCapabilities, SourceCursors, SourceEvent, PresenceData, CityEdit, CityStateSummary } from './types.js';

export interface ArboraTransport {
  invoke(op: string, params?: Record<string, unknown>): Promise<{ result?: unknown; error?: string }>;
}

// ---- TransportError -----------------------------------------------------------

export class TransportError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details?: string,
  ) {
    super(message);
    this.name = 'TransportError';
  }
}

// ---- CitySource interface implementation ----------------------------------

class CitySourceBase implements CitySource {
  kind: SourceKind = 'closed';
  capabilities: SourceCapabilities = { events: false, presence: false, control: false };

  close(): void { /* no-op */ }
  async events(_cursors: SourceCursors): Promise<SourceEvent[]> { return []; }
  async presence(): Promise<PresenceData> { return { avatar: { x: 0, z: 0, heading: 0 }, state: 'idle' }; }
  async saveEdits(_edits: CityEdit[]): Promise<void> { /* no-op */ }
  async planRun(_goal: string): Promise<void> { /* no-op */ }
  async heartbeat(_presence: PresenceData): Promise<void> { /* no-op */ }
  async state(): Promise<CityStateSummary> { return { clock: 0, day: 1, characters: 0, buildings: 0, tasks: 0 }; }
  async acceptHeartbeat(_hb: { avatar: { x: number; z: number; heading: number } }): Promise<void> { /* no-op */ }
}

// ---- ArboraSource -----------------------------------------------------------

export class ArboraSource extends CitySourceBase {
  kind = 'arbora' as const;
  capabilities = { events: true, presence: true, control: true };

  private transport: ArboraTransport;
  private connectionState: ConnectionState = 'Connecting';
  private cursorSeq: number | null = null;
  private activityToken: string | null = null;
  private pollMs: number;
  private pageCap: number;

  constructor(transport: ArboraTransport, options?: { pollMs?: number; pageCap?: number }) {
    super();
    this.transport = transport;
    this.pollMs = options?.pollMs ?? 1000;
    this.pageCap = options?.pageCap ?? 100;
  }

  private async ensureConnected(): Promise<boolean> {
    if (this.connectionState === 'Live') return true;
    try {
      await this.transport.invoke('fleet.city.presence', {});
      this.connectionState = 'Live';
      this.capabilities = { events: true, presence: true, control: true };
      return true;
    } catch {
      this.connectionState = 'Degraded';
      this.capabilities = { events: false, presence: false, control: false };
      return false;
    }
  }

  async events(cursors: SourceCursors): Promise<SourceEvent[]> {
    if (!(await this.ensureConnected())) return [];
    try {
      const result = await this.transport.invoke('events.list', {
        after_seq: cursors.afterSeq,
        activity: cursors.activity,
        limit: this.pageCap,
      });
      return (result as { events?: SourceEvent[] })?.events ?? [];
    } catch {
      return [];
    }
  }

  async presence(): Promise<PresenceData> {
    if (!(await this.ensureConnected())) return { avatar: { x: 0, z: 0, heading: 0 }, state: 'idle' };
    try {
      const result = await this.transport.invoke('fleet.city.presence', {});
      return (result as { avatar?: { x: number; z: number; heading: number }; state?: string }) ??
        { avatar: { x: 0, z: 0, heading: 0 }, state: 'idle' };
    } catch {
      return { avatar: { x: 0, z: 0, heading: 0 }, state: 'idle' };
    }
  }

  async heartbeat(presence: PresenceData): Promise<void> {
    if (!this.capabilities.control) return;
    await this.transport.invoke('fleet.city.heartbeat', presence);
  }

  async acceptHeartbeat(hb: { avatar: { x: number; z: number; heading: number } }): Promise<void> {
    await this.heartbeat({ avatar: hb.avatar, state: 'idle' });
  }

  async saveEdits(edits: CityEdit[]): Promise<void> {
    if (!this.capabilities.control) return;
    await this.transport.invoke('fleet.city.edit', { edits });
  }

  async planRun(goal: string): Promise<void> {
    if (!this.capabilities.control) return;
    await this.transport.invoke('agents.plan_run', { goal });
  }

  async state(): Promise<CityStateSummary> {
    if (!(await this.ensureConnected())) return { clock: 0, day: 1, characters: 0, buildings: 0, tasks: 0 };
    try {
      const result = await this.transport.invoke('fleet.city.state', {});
      return result as CityStateSummary ?? { clock: 0, day: 1, characters: 0, buildings: 0, tasks: 0 };
    } catch {
      return { clock: 0, day: 1, characters: 0, buildings: 0, tasks: 0 };
    }
  }

  close(): void {
    this.connectionState = 'Closed';
  }

  get connectionState(): ConnectionState {
    return this.connectionState;
  }
}

// ---- DemoSource -------------------------------------------------------------

export class DemoSource extends CitySourceBase {
  kind = 'demo' as const;
  capabilities = { events: true, presence: false, control: false };

  private seed: number;
  private step: number = 0;
  private eventTypes = [
    'character.spawned', 'character.idle', 'character.traveling',
    'task.assigned', 'tool.call', 'tool.result', 'knowledge.committed',
    'connector.joined', 'construction.progress', 'building.completed',
  ];

  constructor(seed: number) {
    super();
    this.seed = seed;
  }

  // Deterministic pseudo-random number generator (mulberry32)
  private rng(): number {
    let t = this.seed += 0x6d2b79f5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  async events(_cursors: SourceCursors): Promise<SourceEvent[]> {
    if (this.step > 50) return [];
    this.step++;
    const type = this.eventTypes[Math.floor(this.rng() * this.eventTypes.length)];
    return [{
      id: `demo-ev-${this.step}`,
      type,
      clock: this.step * 144,
      detail: `Demo event ${this.step}: ${type}`,
    }];
  }

  async presence(): Promise<PresenceData> {
    return {
      avatar: { x: this.rng() * 20 - 10, z: this.rng() * 20 - 10, heading: this.rng() * Math.PI * 2 },
      state: 'idle',
    };
  }

  close(): void {
    // no-op
  }
}

// ---- Factory functions ------------------------------------------------------

export function createArboraSource(transport: ArboraTransport, options?: { pollMs?: number; pageCap?: number }): CitySource {
  return new ArboraSource(transport, options);
}

export function createDemoSource(seed: number = 42): CitySource {
  return new DemoSource(seed);
}
