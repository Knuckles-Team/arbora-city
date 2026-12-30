// spec: CITY-SOURCE-R001.1, CITY-SOURCE-R011.2, CITY-SOURCE-R014.4
/**
 * @file index.ts
 * @description The demo source: the bundled fleet snapshot, labelled `demo`.
 * It holds no network code: the planet edits go to the one save store through
 * the demo store (CITY-SOURCE-R014.4) and every other write refuses a
 * `SourceError`, never a silently invented answer. The rows that own a chunk,
 * a machine, a work read, a run view, an event stream, a presence snapshot or
 * a heartbeat are not landed yet — those methods refuse, too.
 */
import { FLEET_SNAPSHOT } from '../../engine/core/ecosystem'
import { readWorldRecord, worldSaveKey, writeWorldRecord } from '../../engine/runtime/save'
import type {
  ApprovalDecision,
  ApprovalFilter,
  ApprovalList,
  CitySource,
  PlanetEditAppend,
  PlanetRef,
  PlanetSnapshotRecord,
  ProposalDecision,
  ProposalList,
  ToolList,
} from '../citySource'
import type { Scenario } from '../scenario'
import { SourceError } from '../errors'
import { DEMO_FLEET_CLASSES } from './fleetClasses'
import { resolveScenarioRoles } from '../scenarioRoles'
import { demoPlanetEdits, type DemoEditBackend, type DemoEditLog, type DemoPlanetEdits, type DemoPlanetEditsOptions } from './planetEdits'

/** A parsed scenario document (CITY-SOURCE-R011.1). */
export type ScenarioDocument = Scenario

// spec: CITY-SOURCE-R014.4 -- the edit log's home is the one save store
// (CITY-WORLD-R122): keyed by the source's world identity, the demo source
// keeps its edits in the local save like every other world record. A damaged
// log is no save: the store starts fresh.
function saveStoreBackend(seed: number): DemoEditBackend {
  const key = worldSaveKey('', String(seed), 'planet-edits')
  return {
    async load(): Promise<DemoEditLog | null> {
      const raw = readWorldRecord(key)
      if (raw === null) return null
      try {
        return JSON.parse(raw) as DemoEditLog
      } catch {
        return null
      }
    },
    async save(log: DemoEditLog): Promise<void> {
      writeWorldRecord(key, JSON.stringify(log))
    },
  }
}

export interface DemoSourceOptions {
  /** The parsed scenario the page loaded, or none. */
  scenario?: ScenarioDocument | null
  // spec: CITY-SOURCE-R014.4 -- the demo planet edit store: the local
  // save's backend and the one notice the page shows when the store has no
  // local save.
  planetEdits?: DemoPlanetEditsOptions
}

function refuse(code: string, message: string, op: string): Promise<never> {
  return Promise.reject(new SourceError(code, message, op))
}

/**
 * Create the demo source. The seed is kept for the generators that read it;
 * every mount names its world seed, so the source takes one (CITY-PACKAGE-R004.2).
 * A role subject no demo connector serves refuses `SCENARIO_ROLE_ABSENT` here;
 * the worker plays the scenario from tick 0 (CITY-SOURCE-R011.2).
 */
export function createDemoSource(
  seed: number,
  options: DemoSourceOptions = {},
): CitySource & { readonly seed: number; readonly scenario: ScenarioDocument | null } {
  const scenario = options.scenario ?? null
  // spec: CITY-SOURCE-R011.2 -- the simulation worker plays the scenario; the source only refuses one it cannot cast.
  if (scenario) resolveScenarioRoles(scenario, DEMO_FLEET_CLASSES)
  // spec: CITY-SOURCE-R014.4 -- the edit store loads the local save when
  // the first planet call needs it: the source is built synchronously and
  // the store is made once, so the page's one notice shows once.
  let editsPromise: Promise<DemoPlanetEdits> | null = null
  const edits = (): Promise<DemoPlanetEdits> => {
    const given = options.planetEdits
    return (editsPromise ??= demoPlanetEdits({
      ...given,
      backend: given?.backend !== undefined ? given.backend : saveStoreBackend(seed),
    }))
  }
  return {
    kind: 'demo',
    seed,
    // spec: CITY-PACKAGE-R004.3
    scenario,
    // spec: CITY-SOURCE-R014.4 -- all six planet edit methods work over the
    // local save, so the capability is on.
    capabilities: { heartbeat: false, edits: false, dispatch: false, control: false, planetEdits: true },
    classes: () => Promise.resolve(DEMO_FLEET_CLASSES),
    fleet: () => Promise.resolve(FLEET_SNAPSHOT),
    layout: () => Promise.resolve(null),
    chunk: () => refuse('UNSUPPORTED', 'the demo source has no chunk system yet', 'chunk'),
    machines: () => refuse('UNSUPPORTED', 'the demo source has no machines yet', 'machines'),
    work: () => refuse('UNSUPPORTED', 'the demo source has no work read yet', 'work'),
    run: () => refuse('UNSUPPORTED', 'the demo source has no runs yet', 'run'),
    events: () => refuse('UNSUPPORTED', 'the worker plays the scenario; the source serves no event stream', 'events'),
    presence: () => refuse('UNSUPPORTED', 'the demo source has no presence yet', 'presence'),
    heartbeat: () => refuse('UNSUPPORTED', 'the demo source publishes no heartbeat', 'heartbeat'),
    saveEdits: () => refuse('UNSUPPORTED', 'the demo source accepts no write', 'saveEdits'),
    planRun: () => refuse('UNSUPPORTED', 'the demo source plans no run', 'planRun'),
    confirm: () => refuse('UNSUPPORTED', 'the demo source accepts no write', 'confirm'),
    ask: () => refuse('UNSUPPORTED', 'the demo source answers no question', 'ask'),
    // Control: the demo source has no signed-in user; every read is empty
    // and every write refuses DEMO_NO_ACTIONS (CITY-SOURCE-R010.4).
    tools: () => Promise.resolve([] as ToolList),
    callTool: () => refuse('DEMO_NO_ACTIONS', 'the demo source takes no tool call', 'callTool'),
    approvals: (_filter?: ApprovalFilter) => Promise.resolve([] as ApprovalList),
    approval: () => refuse('DEMO_NO_ACTIONS', 'the demo source has no approvals', 'approval'),
    decideApproval: (_id: string, _decision: ApprovalDecision) =>
      refuse('DEMO_NO_ACTIONS', 'the demo source takes no approval decision', 'decideApproval'),
    proposals: () => Promise.resolve([] as ProposalList),
    decideProposal: (_id: string, _decision: ProposalDecision) =>
      refuse('DEMO_NO_ACTIONS', 'the demo source takes no proposal decision', 'decideProposal'),
    // spec: CITY-SOURCE-R014.4 -- planet edits: the demo source keeps its
    // edits in the local save through the demo store; the six edit methods
    // work without a host and the capability is on.
    planetPolicy: (ref: PlanetRef) => edits().then((store) => store.planetPolicy(ref)),
    planetEdits: (ref: PlanetRef, afterSeq: number, limit: number) => edits().then((store) => store.planetEdits(ref, afterSeq, limit)),
    appendPlanetEdits: (ref: PlanetRef, put: PlanetEditAppend) => edits().then((store) => store.appendPlanetEdits(ref, put)),
    planetSnapshots: (ref: PlanetRef, keys: readonly string[]) => edits().then((store) => store.planetSnapshots(ref, keys)),
    putPlanetSnapshots: (ref: PlanetRef, records: readonly PlanetSnapshotRecord[]) => edits().then((store) => store.putPlanetSnapshots(ref, records)),
    trimPlanetEdits: (ref: PlanetRef, seqs: readonly number[]) => edits().then((store) => store.trimPlanetEdits(ref, seqs)),
    // spec: CITY-SOURCE-R014.3 -- the grant rides the host's preview and
    // confirm over the shared worlds; the demo planet is the player's alone
    // and no grant covers a single player, so these refuse.
    openPlanetGrant: () => refuse('DEMO_NO_ACTIONS', 'the demo planet is the player alone; no grant covers a single player', 'openPlanetGrant'),
    endPlanetGrant: () => refuse('DEMO_NO_ACTIONS', 'the demo planet is the player alone; no grant covers a single player', 'endPlanetGrant'),
    // spec: CITY-SOURCE-R014.7 -- the owner actions and the brush approvals
    // are the host's preview flow over the shared worlds; the demo planet is
    // local, the player is its owner and its world is open, so these refuse.
    createPlanetWorld: () => refuse('DEMO_NO_ACTIONS', 'the demo planet is local; the world owner actions are the host preview flow', 'createPlanetWorld'),
    changePlanetWorld: () => refuse('DEMO_NO_ACTIONS', 'the demo planet is local; the world owner actions are the host preview flow', 'changePlanetWorld'),
    approvePlanetBrush: () => refuse('DEMO_NO_ACTIONS', 'the demo planet is open to its player; a brush needs no approval', 'approvePlanetBrush'),
    close: () => undefined,
  }
}
