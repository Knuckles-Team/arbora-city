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
import { createScenarioPlayer, type ScenarioPlayer } from './scenarioPlayer'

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
 * With a scenario the player starts at tick 0; a role subject no demo connector
 * serves refuses `SCENARIO_ROLE_ABSENT` here (CITY-SOURCE-R011.2).
 */
export function createDemoSource(
  seed = 42,
  options: DemoSourceOptions = {},
): CitySource & { readonly seed: number; readonly scenario: ScenarioDocument | null; readonly player: ScenarioPlayer | null } {
  const scenario = options.scenario ?? null
  // spec: CITY-SOURCE-R011.2
  const player = scenario ? createScenarioPlayer(scenario, DEMO_FLEET_CLASSES) : null
  player?.start()
  return {
    kind: 'demo',
    seed,
    // spec: CITY-PACKAGE-R004.3
    scenario,
    player,
    capabilities: { heartbeat: false, edits: false, dispatch: false, control: false },
    classes: () => Promise.resolve(DEMO_FLEET_CLASSES),
    fleet: () => Promise.resolve(FLEET_SNAPSHOT),
    layout: () => Promise.resolve(null),
    chunk: () => refuse('UNSUPPORTED', 'the demo source has no chunk system yet', 'chunk'),
    machines: () => refuse('UNSUPPORTED', 'the demo source has no machines yet', 'machines'),
    work: () => refuse('UNSUPPORTED', 'the demo source has no work read yet', 'work'),
    run: () => refuse('UNSUPPORTED', 'the demo source has no runs yet', 'run'),
    events: () => refuse('UNSUPPORTED', 'the scenario player drives the events, not the source', 'events'),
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
    close: () => undefined,
  }
}
