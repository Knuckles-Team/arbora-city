/**
 * @file replayRun.ts
 * @description `replay=<path>`: the page replays a bug report bundle
 * (CITY-RUNTIME-R002.7). `ReplayRunMachine` walks `Loading` -> `Playing` ->
 * `Matched` or `Diverged`, or `Refused`. The page shows the badge `REPLAY`,
 * takes no player input and prints the first divergent tick.
 */
// spec: CITY-RUNTIME-R002.7
import { bootOf, BugReportError, majorOf, parseBugReport, type BugReport } from '../engine/runtime/bugReport'
import { createReplay } from '../engine/runtime/replay'
import { PACKAGE_VERSION } from '../engine/runtime/version'

export const REPLAY_RUN_STATES = ['Loading', 'Playing', 'Matched', 'Diverged', 'Refused'] as const
export type ReplayRunState = (typeof REPLAY_RUN_STATES)[number]
export const REPLAY_RUN_EVENTS = ['Loaded', 'DigestOk', 'DigestBad', 'Finished', 'Refuse'] as const
export type ReplayRunEvent = (typeof REPLAY_RUN_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalReplayTransition extends Error {
  constructor(state: ReplayRunState, event: ReplayRunEvent) {
    super(`IllegalReplayTransition: ${event} in ${state}`)
    this.name = 'IllegalReplayTransition'
  }
}

const EDGES: Readonly<Partial<Record<ReplayRunState, Partial<Record<ReplayRunEvent, ReplayRunState>>>>> = {
  Loading: { Loaded: 'Playing', Refuse: 'Refused' },
  Playing: { DigestOk: 'Playing', DigestBad: 'Diverged', Finished: 'Matched', Refuse: 'Refused' },
}

/** The one function that applies the transition table. */
export function transition(state: ReplayRunState, event: ReplayRunEvent): ReplayRunState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalReplayTransition(state, event)
  return next
}

export const ReplayRunMachine = { states: REPLAY_RUN_STATES, events: REPLAY_RUN_EVENTS, transition } as const

/** Why a replay refused. */
export type ReplayRefusal = 'REPLAY_NEEDS_DEMO' | 'REPLAY_VERSION' | 'REPLAY_INVALID'

export interface ReplayView {
  state: ReplayRunState
  /** The first divergent tick, when the run diverged. */
  divergedAt: number | null
  code: ReplayRefusal | null
  reason: string | null
}

/** Check a parsed bundle against this page: demo only, same major version. */
export function admitBundle(bundle: BugReport, version: string = PACKAGE_VERSION): ReplayRefusal | null {
  if (bundle.mode === 'live') return 'REPLAY_NEEDS_DEMO'
  if (majorOf(bundle.packageVersion) !== majorOf(version)) return 'REPLAY_VERSION'
  return null
}

export interface StartReplayDeps {
  fetchImpl?: typeof fetch
  base?: string
  /** Let the page breathe between digests; a test passes an immediate one. */
  yieldFn?: () => Promise<void>
  onChange?: (view: ReplayView) => void
}

/** Show the replay panel in `container`. */
function render(container: HTMLElement, view: ReplayView): void {
  let panel = container.querySelector<HTMLElement>('.city-replay')
  if (!panel) {
    panel = document.createElement('section')
    panel.className = 'city-replay'
    panel.setAttribute('aria-live', 'polite')
    const badge = document.createElement('span')
    badge.className = 'badge replay'
    badge.textContent = 'REPLAY'
    const state = document.createElement('p')
    state.className = 'city-replay-state'
    const detail = document.createElement('p')
    detail.className = 'city-replay-detail'
    panel.append(badge, state, detail)
    container.replaceChildren(panel)
  }
  panel.dataset.state = view.state
  if (view.code) panel.dataset.code = view.code
  panel.querySelector('.city-replay-state')!.textContent = view.state
  panel.querySelector('.city-replay-detail')!.textContent =
    view.state === 'Diverged'
      ? `First divergent tick: ${view.divergedAt}`
      : view.state === 'Refused'
        ? `${view.code}: ${view.reason ?? ''}`
        : ''
}

/** Load the bundle at `path` (same origin), replay it and compare each digest. */
export async function startReplay(path: string, container: HTMLElement, deps: StartReplayDeps = {}): Promise<ReplayView> {
  const view: ReplayView = { state: 'Loading', divergedAt: null, code: null, reason: null }
  const show = (): void => {
    render(container, view)
    deps.onChange?.({ ...view })
  }
  const step = (event: ReplayRunEvent): void => {
    view.state = transition(view.state, event)
    show()
  }
  const refuse = (code: ReplayRefusal, reason: string): ReplayView => {
    view.code = code
    view.reason = reason
    step('Refuse')
    return view
  }
  const yieldFn = deps.yieldFn ?? (() => new Promise<void>((resolve) => setTimeout(resolve, 0)))
  show()

  let bundle: BugReport
  try {
    const base = deps.base ?? document.baseURI
    const url = new URL(path.replace(/^\//, ''), base)
    if (url.origin !== new URL(base).origin) return refuse('REPLAY_INVALID', 'the bundle is not same-origin')
    const response = await (deps.fetchImpl ?? fetch)(url.href)
    if (!response.ok) return refuse('REPLAY_INVALID', `${path} could not be read`)
    bundle = parseBugReport(await response.json())
  } catch (err) {
    return refuse('REPLAY_INVALID', err instanceof BugReportError ? err.message : `${path} is not a bundle`)
  }
  const refusal = admitBundle(bundle)
  if (refusal) return refuse(refusal, refusal === 'REPLAY_NEEDS_DEMO' ? 'a live bundle cannot replay' : `bundle ${bundle.packageVersion}, page ${PACKAGE_VERSION}`)

  step('Loaded')
  const run = createReplay(bundle.seed, bundle.start.layout, bundle.inputLog, bootOf(bundle))
  for (const expected of bundle.digests) {
    await yieldFn()
    const got = run.advance(expected.tick).find((d) => d.tick === expected.tick)
    if (!got || got.digest !== expected.digest) {
      view.divergedAt = expected.tick
      step('DigestBad')
      return view
    }
    step('DigestOk')
  }
  step('Finished')
  return view
}
