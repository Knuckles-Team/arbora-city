/**
 * Test scenario factory for Arbora City.
 *
 * Each exported function returns a fully configured { world, options } pair
 * that can be used by tests to initialise the city engine in a known state.
 *
 * The scenarios mutate the shared `world` via `initSim()` and then apply
 * targeted adjustments (time of day, character states, building online flags,
 * etc.) so every test starts from a predictable baseline.
 */

import { CORE_COMPONENTS, CONNECTOR_CATALOG, ROSTER } from '../engine/ecosystem.js';
import { PLOTS, X_ROADS, Z_ROADS, buildingDoor, findPath } from '../engine/layout.js';
import { bus, makeEvent } from '../engine/events.js';
import { world, initSim, isNight, NIGHT_START, NIGHT_END } from '../engine/sim.js';
import { pinBytes, pinnedBytes } from '../engine/assets.js';
import type {
  Building,
  Character,
  CharacterState,
  CharacterDef,
  CityWorld,
  CitySource,
  SourceCapabilities,
  SourceCursors,
  SourceEvent,
  CityEdit,
  PresenceData,
  CityStateSummary,
  Task,
  Plot,
  Construction,
  EventRecord,
} from '../engine/types.js';
import type { MountOptions } from '../engine/index.js';

// ---- Types ----------------------------------------------------------------

export interface ScenarioState {
  /** The city world state as configured by the scenario */
  world: CityWorld;
  /** Mount options to pass to mountCity() */
  options: MountOptions;
}

/**
 * A scenario setup function.
 * Called by tests; each call receives a clean world (via initSim).
 */
export type ScenarioFn = (w: CityWorld) => void;

// ---- Mock source ------------------------------------------------------------

/**
 * Minimal mock CitySource for tests that don't need real platform events.
 * In simulated mode the source is irrelevant — the sim loop drives everything.
 */
function createMockSource(kind: 'demo' | 'arbora' = 'demo'): CitySource {
  return {
    kind,
    capabilities: { events: true, presence: true, control: true },
    close(): void { /* no-op */ },
    async events(_cursors: SourceCursors): Promise<SourceEvent[]> {
      return [];
    },
    async presence(): Promise<PresenceData> {
      return {
        avatar: { x: 0, z: 0, heading: 0 },
        state: 'idle',
      };
    },
    async saveEdits(_edits: CityEdit[]): Promise<void> { /* no-op */ },
    async planRun(_goal: string): Promise<void> { /* no-op */ },
    async heartbeat(_presence: PresenceData): Promise<void> { /* no-op */ },
    async state(): Promise<CityStateSummary> {
      return {
        clock: world.clock,
        day: world.day,
        characters: world.characters.length,
        buildings: Object.keys(world.buildings).length,
        tasks: world.tasks.length,
      };
    },
    async acceptHeartbeat(_hb: { avatar: { x: number; z: number; heading: number } }): Promise<void> { /* no-op */ },
  };
}

// ---- Helpers ----------------------------------------------------------------

/**
 * Reset the world to the default state (same as initSim does on mount).
 */
function resetWorld(): void {
  // Rebuild world from scratch
  Object.assign(world, {
    day: 1,
    clock: 9 * 3600,
    timeScale: 144,
    characters: [],
    buildings: {},
    plots: PLOTS.map(p => ({ x: p.x, z: p.z, buildingId: null, construction: null } as Plot)),
    tasks: [],
    stats: { knowledge: 0, toolCalls: 0, tasksDone: 0, incidents: 0, approvals: 0, dispatches: 0 },
    firstVisit: null,
  } as Partial<CityWorld>);
  initSim();
}

/**
 * Set all characters' states.
 */
function setCharacterStates(states: Record<string, CharacterState>): void {
  for (const ch of world.characters) {
    const target = states[ch.id];
    if (target) {
      ch.state = target;
      ch.mood = target === 'sleeping' ? 'recharging' : target;
      if (target === 'sleeping') {
        ch.visible = false;
      }
    }
  }
}

/**
 * Set building online/offline flags by ID.
 */
function setBuildingOnline(buildings: string[], online: boolean): void {
  for (const id of buildings) {
    const b = world.buildings[id];
    if (b) b.online = online;
  }
}

/**
 * Clear all tasks.
 */
function clearTasks(): void {
  world.tasks = [];
  for (const ch of world.characters) {
    (ch as any).task = null;
  }
}

/**
 * Set world clock time directly (in in-game seconds since midnight).
 */
function setClock(seconds: number): void {
  world.clock = seconds;
}

/**
 * Set specific stats values.
 */
function setStats(stats: Partial<CityWorld['stats']>): void {
  Object.assign(world.stats, stats);
}

/**
 * Set firstVisit.
 */
function setFirstVisit(buildingId: string | null, age = 0): void {
  world.firstVisit = buildingId ? { buildingId, age } : null;
}

/**
 * Set all AI characters to a given state.
 */
function setAIStates(state: CharacterState): void {
  for (const ch of world.characters) {
    if (ch.kind === 'ai') {
      ch.state = state;
      ch.mood = state === 'working' ? 'focused' : state === 'sleeping' ? 'recharging' : 'wandering';
      if (state === 'sleeping') ch.visible = false;
    }
  }
}

/**
 * Set all characters (including humans) to a given state.
 */
function setAllStates(state: CharacterState): void {
  for (const ch of world.characters) {
    ch.state = state;
    ch.mood = state === 'sleeping' ? 'recharging' : state === 'working' ? 'focused' : 'wandering';
    if (state === 'sleeping') ch.visible = false;
  }
}

/**
 * Simulate active tasks for agents (useful for "busy city" scenarios).
 */
function simulateTasks(): void {
  let seq = 0;
  for (const ch of world.characters) {
    if (ch.kind !== 'ai') continue;
    // Find an online building
    const bldgs = Object.values(world.buildings).filter(b => b.online);
    if (!bldgs.length) continue;
    const bldg = bldgs[Math.floor(Math.random() * bldgs.length)];
    const tool = bldg.tools?.[0] || 'default';
    const task: Task = {
      id: `t-${++seq}`,
      agentId: ch.id,
      buildingId: bldg.id,
      tool,
      approvalRequired: Math.random() < 0.2,
      state: 'active',
      calls: 1 + Math.floor(Math.random() * 3),
    };
    world.tasks.unshift(task);
    (ch as any).task = task;
  }
}

// ---- Scenarios --------------------------------------------------------------

/**
 * Full city: all connectors present, all agents active, high quality.
 * Simulates a fully-populated city at 10:30 AM on day 1.
 */
export function createFullCity(): ScenarioState {
  resetWorld();

  // Ensure all connectors are present
  setBuildingOnline(
    CONNECTOR_CATALOG.filter(c => !world.buildings[c.id]).map(c => c.id),
    true
  );

  // All buildings online
  for (const b of Object.values(world.buildings)) {
    b.online = true;
  }

  // All AI agents working (daytime — 10:30 AM)
  setClock(10.5 * 3600);
  setAIStates('working');

  // Humans doing their jobs
  setCharacterStates({
    'the-mayor': 'awaiting',
    'officer-meter': 'patrolling',
    'pivot': 'idle',
  });

  // Populate tasks
  simulateTasks();

  // Stats at a realistic mid-morning level
  setStats({
    knowledge: 12,
    toolCalls: 47,
    tasksDone: 8,
    incidents: 3,
    approvals: 2,
    dispatches: 15,
  });

  // Fresh connectors
  const freshConnectors = CONNECTOR_CATALOG.filter(c => world.buildings[c.id]);
  for (const id of freshConnectors.slice(0, 3)) {
    world.buildings[id].fresh = 600;
  }

  return {
    world: { ...world, characters: world.characters.map(c => ({ ...c })), buildings: { ...world.buildings } },
    options: { source: createMockSource('demo'), quality: 'high' },
  };
}

/**
 * Core landmarks only: no connectors built, minimal scenario.
 */
export function createCoreOnly(): ScenarioState {
  resetWorld();

  // Remove all connector buildings
  const connectorIds = new Set(CONNECTOR_CATALOG.map(c => c.id));
  for (const id of Object.keys(world.buildings)) {
    if (connectorIds.has(id)) {
      delete world.buildings[id];
    }
  }

  // Clear all plots so no buildings are placed
  for (const p of world.plots) {
    (p as any).buildingId = null;
    (p as any).construction = null;
  }

  // Only core characters remain — remove AI agents, keep humans
  const humanIds = new Set(['the-mayor', 'officer-meter', 'pivot']);
  world.characters = world.characters.filter(c => humanIds.has(c.id));

  // Reset stats
  setStats({ knowledge: 0, toolCalls: 0, tasksDone: 0, incidents: 0, approvals: 0, dispatches: 0 });

  setClock(9 * 3600);

  return {
    world: { ...world, characters: world.characters.map(c => ({ ...c })), buildings: { ...world.buildings } },
    options: { source: createMockSource('demo'), quality: 'medium' },
  };
}

/**
 * Minimal city: just Arbora landmark and 2 characters.
 */
export function createMinCity(): ScenarioState {
  resetWorld();

  // Remove all buildings except Arbora
  for (const id of Object.keys(world.buildings)) {
    if (id !== 'arbora') {
      delete world.buildings[id];
    }
  }

  // Only keep 2 characters (first two from roster)
  world.characters = world.characters.slice(0, 2);

  // Clear plots
  for (const p of world.plots) {
    (p as any).buildingId = null;
    (p as any).construction = null;
  }

  setStats({ knowledge: 0, toolCalls: 0, tasksDone: 0, incidents: 0, approvals: 0, dispatches: 0 });
  setClock(9 * 3600);

  return {
    world: { ...world, characters: world.characters.map(c => ({ ...c })), buildings: { ...world.buildings } },
    options: { source: createMockSource('demo'), quality: 'low' },
  };
}

/**
 * Night city: midnight, all agents sleeping, dimmed state.
 * Clock set to 00:00 (midnight) on day 2.
 */
export function createNightCity(): ScenarioState {
  resetWorld();

  setClock(0); // Midnight — full night

  // All characters sleeping
  setAllStates('sleeping');

  // All buildings still online but idle
  for (const b of Object.values(world.buildings)) {
    b.online = true;
    b.flash = 0;
  }

  // Clear tasks
  clearTasks();

  // Stats preserved from a day of activity
  setStats({
    knowledge: 5,
    toolCalls: 23,
    tasksDone: 4,
    incidents: 1,
    approvals: 1,
    dispatches: 9,
  });

  return {
    world: { ...world, characters: world.characters.map(c => ({ ...c })), buildings: { ...world.buildings } },
    options: { source: createMockSource('demo'), quality: 'medium' },
  };
}

/**
 * Busy city: maximum activity, all agents working, all buildings online.
 * Simulates peak afternoon hours (2:30 PM).
 */
export function createBusyCity(): ScenarioState {
  resetWorld();

  // All connectors online and active
  setBuildingOnline(CONNECTOR_CATALOG.map(c => c.id), true);

  // All AI agents working
  setClock(14.5 * 3600); // 2:30 PM
  setAIStates('working');

  // Humans at their stations
  setCharacterStates({
    'the-mayor': 'idle',
    'officer-meter': 'patrolling',
    'pivot': 'sleeping',
  });

  // Many active tasks
  simulateTasks();

  // High stats from a productive day
  setStats({
    knowledge: 34,
    toolCalls: 156,
    tasksDone: 28,
    incidents: 12,
    approvals: 8,
    dispatches: 45,
  });

  // All buildings have fresh bonus (just completed construction)
  for (const b of Object.values(world.buildings)) {
    b.fresh = 300 + Math.random() * 600;
  }

  return {
    world: { ...world, characters: world.characters.map(c => ({ ...c })), buildings: { ...world.buildings } },
    options: { source: createMockSource('demo'), quality: 'high' },
  };
}

/**
 * Night shift: exactly 3 operators working at night.
 * Clock at 2:00 AM — Pivot is awake, plus two AI agents on night duty.
 */
export function createNightShift(): ScenarioState {
  resetWorld();

  setClock(2 * 3600); // 2:00 AM

  // Nighttime — default is everyone sleeping, but we keep 3 awake
  for (const ch of world.characters) {
    if (ch.kind === 'human') {
      // Human operators: keep Pivot (night operator), sleep the rest
      if (ch.id === 'pivot') {
        ch.state = 'patrolling';
        ch.mood = 'night patrol';
        ch.visible = true;
      } else {
        ch.state = 'sleeping';
        ch.mood = 'recharging';
        ch.visible = false;
      }
    } else {
      // AI agents: keep 2 working, sleep the rest
      // Pick the first 2 AI agents
      if (ch.state === 'working') {
        // Already in night-working state
        ch.mood = 'night shift';
      }
    }
  }

  // Explicitly set the night workers
  const nightWorkers = world.characters.filter(c => c.kind === 'ai' && c.state === 'working').slice(0, 2);
  for (const ch of nightWorkers) {
    ch.state = 'working';
    ch.mood = 'night shift';
    ch.visible = true;
  }

  // Sleep everyone else
  for (const ch of world.characters) {
    if (ch.kind === 'ai' && ch.state !== 'working') {
      ch.state = 'sleeping';
      ch.visible = false;
    }
  }

  // Pivot should have a task
  const pivot = world.characters.find(c => c.id === 'pivot') as Character | undefined;
  if (pivot) {
    pivot.state = 'patrolling';
    pivot.mood = 'night patrol';
  }

  // A couple of night-active tasks
  clearTasks();
  let seq = 0;
  for (const ch of world.characters.filter(c => c.kind === 'ai' && c.state === 'working')) {
    const bldgs = Object.values(world.buildings).filter(b => b.online);
    if (!bldgs.length) continue;
    const bldg = bldgs[Math.floor(Math.random() * bldgs.length)];
    const task: Task = {
      id: `t-night-${++seq}`,
      agentId: ch.id,
      buildingId: bldg.id,
      tool: bldg.tools?.[0] || 'night.task',
      approvalRequired: false,
      state: 'active',
      calls: 2,
    };
    world.tasks.unshift(task);
    (ch as any).task = task;
  }

  setStats({ knowledge: 3, toolCalls: 8, tasksDone: 1, incidents: 0, approvals: 0, dispatches: 3 });

  return {
    world: { ...world, characters: world.characters.map(c => ({ ...c })), buildings: { ...world.buildings } },
    options: { source: createMockSource('demo'), quality: 'medium' },
  };
}

/**
 * Half capacity: 50% of connectors built, half the agents present.
 * Represents a city mid-growth.
 */
export function createHalfCapacity(): ScenarioState {
  resetWorld();

  const halfConnectors = CONNECTOR_CATALOG.slice(0, Math.ceil(CONNECTOR_CATALOG.length / 2));

  // Build only half the connectors by placing them on plots
  const builtIds = new Set<string>();
  let plotIdx = 0;
  for (const c of halfConnectors) {
    const plot = world.plots[plotIdx++];
    if (plot) {
      const b = {
        id: c.id,
        name: c.name,
        kind: c.archetype || '',
        category: 'connector' as const,
        color: c.color,
        role: c.blurb || '',
        tools: c.tools || [],
        rooms: (c.tools || []).slice(0, 3),
        x: plot.x, z: plot.z,
        w: 7, d: 7,
        live: c.live || false,
        repo: c.repo,
        blurb: c.blurb,
        online: true,
        visits: 0,
        fresh: 900,
        flash: 0,
        door: null,
      } as Building;
      world.buildings[c.id] = b;
      (plot as any).buildingId = c.id;
      builtIds.add(c.id);
    }
  }

  // Half the agents present (first half of roster)
  const halfCount = Math.ceil(ROSTER.length / 2);
  world.characters = world.characters.slice(0, halfCount);

  // All present agents idle
  for (const ch of world.characters) {
    if (ch.kind === 'ai') {
      ch.state = 'idle';
      ch.mood = 'wandering';
      ch.wanderTimer = 3 + Math.random() * 5;
    }
  }

  // No tasks
  clearTasks();

  setStats({
    knowledge: 2,
    toolCalls: 5,
    tasksDone: 1,
    incidents: 0,
    approvals: 0,
    dispatches: 3,
  });

  setClock(11 * 3600);

  return {
    world: { ...world, characters: world.characters.map(c => ({ ...c })), buildings: { ...world.buildings } },
    options: { source: createMockSource('demo'), quality: 'medium' },
  };
}

/**
 * Economic crisis: all buildings offline, no tasks, low economy.
 * Represents a total system failure scenario.
 */
export function createEconomicCrisis(): ScenarioState {
  resetWorld();

  // All buildings offline
  for (const b of Object.values(world.buildings)) {
    b.online = false;
  }

  // All agents idle (nowhere to work)
  for (const ch of world.characters) {
    ch.state = 'idle';
    ch.mood = 'unemployed';
  }

  // No tasks
  clearTasks();

  // Stale stats from before the crisis
  setStats({
    knowledge: 0,
    toolCalls: 0,
    tasksDone: 0,
    incidents: 8,  // many incidents during the crisis
    approvals: 0,
    dispatches: 0,
  });

  // Buildings lost their freshness
  for (const b of Object.values(world.buildings)) {
    b.fresh = 0;
  }

  // FirstVisit is owed — the Medulla needs its first visit
  setFirstVisit('medulla', 200); // 200 seconds into the grace period

  // Early morning — the city has just awakened to disaster
  setClock(9 * 3600 + 60); // 9:01 AM

  return {
    world: { ...world, characters: world.characters.map(c => ({ ...c })), buildings: { ...world.buildings } },
    options: { source: createMockSource('demo'), quality: 'medium' },
  };
}

// ---- Export all scenarios as a map for iteration ----------------------------

export const SCENARIOS: Record<string, ScenarioFn> = {
  fullCity: createFullCity,
  coreOnly: createCoreOnly,
  minCity: createMinCity,
  nightCity: createNightCity,
  busyCity: createBusyCity,
  nightShift: createNightShift,
  halfCapacity: createHalfCapacity,
  economicCrisis: createEconomicCrisis,
};

/**
 * Get the count of scenarios available.
 */
export function scenarioCount(): number {
  return Object.keys(SCENARIOS).length;
}

/**
 * Get the names of all scenarios.
 */
export function scenarioNames(): string[] {
  return Object.keys(SCENARIOS);
}
