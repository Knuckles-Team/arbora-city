// spec: CITY-PERF-R019.2
/**
 * @file governor.ts
 * @description CITY-PERF-R019.2: a governor lowers quality before a frame
 * is late. It reads the GPU time of the last 30 frames; when the p95
 * passes 95 percent of the target — R019.1's frame, whose shares add up
 * to 8.33 ms — it goes one step down the fixed list, and when the p95
 * stays below 75 percent for 5 s it goes one step up. The steps are fixed
 * and lower one thing each; the split rule of CITY-PLANET-R020.4 never
 * changes from frame to frame, and no step touches the simulation, the
 * collision, the weather or what a player can see of another player. A
 * device without GPU timers uses the raw frame interval — the caller
 * supplies either as `gpuMs`. The edge table is in data-model.md: the
 * states full, lowered and floor with the events over, over-last, under
 * and under-first; an illegal pair never fires, and an illegal state
 * refuses with GOVERNOR_STATE_ILLEGAL.
 */
import { NumberRing, percentile } from './perf'

/** The frame target the governor guards: R019.1's shares add up to 8.33 ms. */
export const GOVERNOR_TARGET_MS = 8.33

/** The governor reads the GPU time of the last 30 frames. */
export const GOVERNOR_WINDOW = 30

/** The fixed steps, one for each, in the order the governor lowers them. */
export const GOVERNOR_STEPS = ['volume records', 'cloud steps', 'plant density beyond 200 m', 'bounce lights', 'splat size limit', 'internal height'] as const

/** The p95 fraction above which the governor steps down: 95 percent of the target. */
const OVER_FRACTION = 0.95

/** The p95 fraction below which the governor steps up: 75 percent of the target. */
const UNDER_FRACTION = 0.75

/** The ms the p95 stays below 75 percent before the governor steps up: 5 s. */
const UNDER_HOLD_MS = 5_000

/** The ms between two steps: at most one step for each 5 s. */
const STEP_INTERVAL_MS = 5_000

/** The governor's phase: `full` stands at no step, `lowered` at a middle step, `floor` at the last entry of the list. */
export type GovernorPhase = 'full' | 'lowered' | 'floor'

/**
 * The governor's state: the phase, the steps taken so far, the GPU time of
 * the last 30 frames, the ms the p95 first stayed below 75 percent and the
 * ms of the last step. One fixed tick owns the state; `governorStep`
 * advances it in place — validate first, then commit whole — and returns
 * it.
 */
export interface GovernorState {
  /** The phase the governor stands at. */
  phase: GovernorPhase
  /** The steps taken so far, 0 to the length of the step list. */
  steps: number
  /** The GPU time of the last 30 frames. */
  window: NumberRing
  /** The ms the p95 first stayed below 75 percent of the target; null when it does not. */
  underSinceMs: number | null
  /** The ms of the last step; null before the first. */
  lastStepMs: number | null
}

/** The governor's opening state: full, no evidence, no step. */
export function createGovernorState(): GovernorState {
  return { phase: 'full', steps: 0, window: new NumberRing(GOVERNOR_WINDOW), underSinceMs: null, lastStepMs: null }
}

/**
 * One governor step at `nowMs` with the frame's GPU time `gpuMs` (a device
 * without GPU timers uses the raw frame interval): the sample joins the
 * window; once it holds 30 frames the p95 decides — over 95 percent of the
 * target steps down (the step that lands on the last entry of the list is
 * `over-last`), under 75 percent for 5 s steps up (the step back to none
 * is `under-first`) — at most one step for each 5 s. At the floor the
 * governor stays when the frame is still late and at full it stays when
 * the frame is fast: an illegal pair never fires. An illegal state — a
 * phase that disagrees with the steps — refuses with GOVERNOR_STATE_ILLEGAL.
 */
export function governorStep(state: GovernorState, gpuMs: number, nowMs: number): GovernorState {
  if (
    !Number.isInteger(state.steps) ||
    state.steps < 0 ||
    state.steps > GOVERNOR_STEPS.length ||
    (state.steps === 0 && state.phase !== 'full') ||
    (state.steps === GOVERNOR_STEPS.length && state.phase !== 'floor') ||
    (state.steps > 0 && state.steps < GOVERNOR_STEPS.length && state.phase !== 'lowered')
  ) {
    throw new Error(`GOVERNOR_STATE_ILLEGAL: phase '${state.phase}' with ${state.steps} steps`)
  }
  state.window.push(gpuMs)
  if (state.window.length < GOVERNOR_WINDOW) return state
  const p95 = percentile(state.window.values(), 95)
  const over = p95 > OVER_FRACTION * GOVERNOR_TARGET_MS
  const under = p95 < UNDER_FRACTION * GOVERNOR_TARGET_MS
  state.underSinceMs = under ? (state.underSinceMs ?? nowMs) : null
  if (state.lastStepMs !== null && nowMs - state.lastStepMs < STEP_INTERVAL_MS) return state
  if (over && state.steps < GOVERNOR_STEPS.length) {
    // Step down one: `over`, or `over-last` when the step lands on the last entry.
    state.steps += 1
    state.phase = state.steps === GOVERNOR_STEPS.length ? 'floor' : 'lowered'
    state.lastStepMs = nowMs
    return state
  }
  if (under && state.underSinceMs !== null && nowMs - state.underSinceMs >= UNDER_HOLD_MS && state.steps > 0) {
    // Step up one: `under`, or `under-first` when the step returns to none.
    state.steps -= 1
    state.phase = state.steps === 0 ? 'full' : 'lowered'
    state.lastStepMs = nowMs
    return state
  }
  return state
}
