// spec: CITY-RENDER-R005.4
/**
 * @file reflections.ts
 * @description CITY-RENDER-R005.4: reflections come from one environment
 * probe. The reflection type is none or probe; a probe is a cube map of
 * the sky, terrain and nearby buildings at LOD2 (the bake in
 * `src/engine/render/probe.ts`), and every node material samples this one
 * probe. No planar or screen-space reflection is added. `updateProbe` is
 * the caller chain's step — `frameEnvironment` -> `updateProbe(sky,
 * weather)` -> the environment map of every node material — and it holds
 * no shared state: the caller supplies the state, the sky and the
 * weather, and the same input gives the same output. The frame wiring
 * lands with the row that owns `frameEnvironment`.
 */
import {
  REBAKE_MINUTES,
  SUN_REBAKE_DEG,
  bakeFace,
  createProbe,
  sunMovedDeg,
  type ProbeState,
  type ProbeSun,
} from '../../../engine/core/probe';

/** The reflection type: none or probe. */
export const ReflectionType = {
  None: 'none',
  Probe: 'probe',
} as const;
export type ReflectionType = (typeof ReflectionType)[keyof typeof ReflectionType];

/**
 * Set the reflection type: the type accepts none or probe and refuses
 * any other string — a refusal returns null and the setting stands.
 */
export function setReflectionType(next: string): ReflectionType | null {
  if (next !== ReflectionType.None && next !== ReflectionType.Probe) return null;
  return next;
}

/**
 * One frame of the environment probe: a baking probe renders one more
 * face of its bake; a baked probe stands until the sun moves more than
 * 5 degrees, the weather type changes, or 60 game minutes pass — then a
 * new bake begins and renders its first face this frame. Pure: the same
 * input gives the same output, and the input state stands.
 */
export function updateProbe(sky: ProbeSun, weather: string, state: ProbeState, gameMinutes: number): ProbeState {
  if (state.phase === 'baked') {
    const stale =
      sunMovedDeg(state.sun, sky) > SUN_REBAKE_DEG ||
      weather !== state.weather ||
      gameMinutes - state.sinceMinute >= REBAKE_MINUTES;
    if (!stale) return state;
    return bakeFace(createProbe(state.tier, sky, weather, gameMinutes));
  }
  return bakeFace(state);
}
