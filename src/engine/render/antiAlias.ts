// spec: CITY-RENDER-R007.8
/**
 * @file antiAlias.ts
 * @description CITY-RENDER-R007.8: anti-aliasing has a type, a strength
 * and a performance guard. The types are MSAA 4x, FXAA and SMAA. MSAA
 * is the default on the high and mid tiers where the backend supports
 * it, and FXAA is the default on the low tier. A monitor measures the
 * 95th percentile frame time; when it exceeds the budget for 3 s in a
 * row, the type drops one step (SMAA to FXAA, MSAA to FXAA) and never
 * rises again in that session. Caller chain: `renderFrame -> selectAa`,
 * `applyAa`, `monitorAa` — this row owns the decisions and the guard's
 * state; the wiring row that owns the frame applies them to the
 * renderer.
 */
import type { QualityTier } from '../arch/profiles'
import { TARGET_FRAME_MS } from '../core/frameBudget'
import type { Backend } from './backend'

/** The anti-aliasing types: MSAA 4x, FXAA and SMAA. */
export type AaType = 'msaa4x' | 'fxaa' | 'smaa'

/** The breach must hold this long (ms) before the type drops one step. */
export const AA_BREACH_MS = 3000

/**
 * The guard's state: the current type, the start of the current breach
 * streak (null when no breach holds), and the one-way drop latch.
 */
export interface AaMonitorState {
  type: AaType
  breachStartMs: number | null
  dropped: boolean
}

/** The render target `applyAa` acts on: the main target's multisample flag. */
export interface AaTarget {
  antialias: boolean
}

/** The guard state at the type `selectAa` picked. */
export function createAaMonitorState(type: AaType): AaMonitorState {
  return { type, breachStartMs: null, dropped: false }
}

/**
 * The type a tier selects: FXAA on the low tier; MSAA 4x on the high
 * and mid tiers where the backend supports it (webgl2 and webgpu both
 * multisample the main target); with no backend there is no GPU path,
 * so FXAA.
 */
export function selectAa(tier: QualityTier, backend: Backend): AaType {
  if (tier === 'low') return 'fxaa'
  return backend === 'none' ? 'fxaa' : 'msaa4x'
}

/**
 * Applies the type to the render target: MSAA 4x multisamples the main
 * target; FXAA and SMAA are post effects and leave it single-sampled.
 */
export function applyAa(target: AaTarget, type: AaType): AaTarget {
  target.antialias = type === 'msaa4x'
  return target
}

/**
 * Advances the guard by one measured p95 frame-time interval: while the
 * p95 exceeds the frame budget the breach streak grows, and a streak of
 * `AA_BREACH_MS` or more drops the type one step — SMAA to FXAA, MSAA to
 * FXAA, FXAA being the floor — and latches `dropped`, so no later fast
 * second raises it. A fast interval breaks the streak. The step commits
 * in place and allocates nothing per frame (CITY-ARCH-R017), as the
 * governor step does.
 */
export function monitorAa(
  state: AaMonitorState,
  frameStats: { p95Ms: number },
  nowMs: number,
): AaMonitorState {
  if (state.dropped) return state
  if (frameStats.p95Ms > TARGET_FRAME_MS) {
    if (state.breachStartMs === null) state.breachStartMs = nowMs
    if (nowMs - state.breachStartMs >= AA_BREACH_MS) {
      // SMAA to FXAA, MSAA to FXAA: the drop lands on the floor.
      state.type = 'fxaa'
      state.dropped = true
      state.breachStartMs = null
    }
  } else {
    state.breachStartMs = null
  }
  return state
}
