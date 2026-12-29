// spec: CITY-SOURCE-R001.1, CITY-SOURCE-R011.2
/**
 * @file index.ts
 * @description The demo source: the bundled fleet snapshot, labelled `demo`.
 * It holds no network code and accepts no write. The rows that own a chunk, a
 * machine, a work read, a run view, an event stream, a presence snapshot or a
 * heartbeat are not landed yet — those methods refuse `SourceError`, never a
 * silently invented answer.
 */
import { FLEET_SNAPSHOT } from '../../engine/core/ecosystem'
import type {
  ApprovalDecision,
  ApprovalFilter,
  ApprovalList,
  CitySource,
  ProposalDecision,
  ProposalList,
  ToolList,
} from '../citySource'
import type { Scenario } from '../scenario'
import { SourceError } from '../errors'
import { DEMO_FLEET_CLASSES } from './fleetClasses'
import { resolveScenarioRoles } from '../scenarioRoles'

/** A parsed scenario document (CITY-SOURCE-R011.1). */
export type ScenarioDocument = Scenario

export interface DemoSourceOptions {
  /** The parsed scenario the page loaded, or none. */
  scenario?: ScenarioDocument | null
}

function refuse(code: string, message: string, op: string): Promise<never> {
  return Promise.reject(new SourceError(code, message, op))
}

/**
 * Create the demo source. The seed is kept for the generators that read it.
 * A role subject no demo connector serves refuses `SCENARIO_ROLE_ABSENT` here;
 * the worker plays the scenario from tick 0 (CITY-SOURCE-R011.2).
 */
export function createDemoSource(
  seed = 42,
  options: DemoSourceOptions = {},
): CitySource & { readonly seed: number; readonly scenario: ScenarioDocument | null } {
  const scenario = options.scenario ?? null
  // spec: CITY-SOURCE-R011.2 -- the simulation worker plays the scenario; the source only refuses one it cannot cast.
  if (scenario) resolveScenarioRoles(scenario, DEMO_FLEET_CLASSES)
  return {
    kind: 'demo',
    seed,
    // spec: CITY-PACKAGE-R004.3
    scenario,
    capabilities: { heartbeat: false, edits: false, dispatch: false, control: false, planetEdits: false },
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
    // spec: CITY-SOURCE-R014.1 -- planet edits: the demo source keeps its
    // store in the local save only once CITY-SOURCE-R014.4 lands it, so the
    // capability is off and every call refuses here.
    planetPolicy: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'planetPolicy'),
    planetEdits: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'planetEdits'),
    appendPlanetEdits: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'appendPlanetEdits'),
    planetSnapshots: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'planetSnapshots'),
    putPlanetSnapshots: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'putPlanetSnapshots'),
    trimPlanetEdits: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'trimPlanetEdits'),
    openPlanetGrant: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'openPlanetGrant'),
    endPlanetGrant: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'endPlanetGrant'),
    // spec: CITY-SOURCE-R014.7 -- the owner actions and the large brushes
    // join the same store: they refuse with it until CITY-SOURCE-R014.4
    // lands the demo store.
    createPlanetWorld: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'createPlanetWorld'),
    changePlanetWorld: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'changePlanetWorld'),
    approvePlanetBrush: () => refuse('PLANET_EDITS_UNSUPPORTED', 'the demo source has no planet edit store yet', 'approvePlanetBrush'),
    close: () => undefined,
  }
}
