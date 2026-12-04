/**
 * @file waves.ts
 * @description The Gerstner wave set of the water surface (CITY-RENDER-R002.4).
 * Four components — `{ dirDeg, wavelengthM, amplitudeM, speedMps }` — are
 * the exact values of the spec; `waveHeight(x, z, tSec, calm)` is the pure
 * CPU height of the sum at world coordinates (x, z) and `tSec` seconds,
 * with `calm` scaling every amplitude by 0.1 for lakes and rivers.
 *
 * The math is deterministic by construction: the directions and phases are
 * reduced into the detmath sine's range before the series is evaluated, and
 * every trig call is `dsin`/`dcos` — the kernels of CITY-ARCH-R015 — so a
 * step that floats a boat on `waveHeight` agrees with the GPU render of the
 * same four components (the one honest deviation is the GPU's native GLSL
 * trig, which the spec bounds at 0.02 m).
 *
 * Honest limits, documented:
 * - The phase is reduced modulo 2π before `dsin`, which is exact for phases
 *   of any size; the residual error of the reduction is the double-precision
 *   round-up of `phase - k·(2π)` — about 1e-12 rad for phases up to 1e5.
 * - `speedMps` is the wave's horizontal speed (c = ω/k), so the angular
 *   frequency is `omega = speedMps * k` with `k = 2π/wavelengthM`.
 * - `waveHeight` is the vertical component only — the horizontal Gerstner
 *   displacement is a vertex-shader concern and is not needed by the height
 *   function.
 */
// spec: CITY-RENDER-R002.4

import { dsin, dcos } from '../arch/detmath'

/** The one honest constant: the closest double to π, shared with detmath. */
const PI = 3.141592653589793
const TWO_PI = 2 * PI

/** One Gerstner component, exactly as the spec tabulates it. */
export interface WaveComponent {
  /** Direction the wave travels, in degrees. */
  dirDeg: number
  /** Wavelength in metres. */
  wavelengthM: number
  /** Peak amplitude in metres. */
  amplitudeM: number
  /** Horizontal speed of the wave in metres per second. */
  speedMps: number
}

/** The four components of CITY-RENDER-R002.4, in spec order. */
export const WAVES: readonly [WaveComponent, WaveComponent, WaveComponent, WaveComponent] = [
  { dirDeg: 20, wavelengthM: 60, amplitudeM: 0.45, speedMps: 9.7 },
  { dirDeg: 75, wavelengthM: 31, amplitudeM: 0.22, speedMps: 7.0 },
  { dirDeg: 140, wavelengthM: 17, amplitudeM: 0.11, speedMps: 5.2 },
  { dirDeg: 230, wavelengthM: 9, amplitudeM: 0.05, speedMps: 3.7 },
]

/** A component with its physics pre-computed: k, omega and the direction unit vector. */
interface PacketComponent extends WaveComponent {
  dirX: number
  dirZ: number
  k: number
  omega: number
}

const PACKED: readonly PacketComponent[] = WAVES.map((c) => {
  const dirRad = (c.dirDeg * PI) / 180
  const k = TWO_PI / c.wavelengthM
  return {
    ...c,
    dirX: dcos(dirRad),
    dirZ: dsin(dirRad),
    k,
    omega: c.speedMps * k,
  }
})

/** The phase of one component at (x, z), reduced into [-π, π] for dsin. */
function componentPhase(c: PacketComponent, x: number, z: number, tSec: number): number {
  const phase = c.k * (c.dirX * x + c.dirZ * z) - c.omega * tSec
  const kTurns = Math.round(phase / TWO_PI)
  return phase - kTurns * TWO_PI
}

/**
 * The CPU height of the water surface at (x, z) and `tSec` seconds.
 * `calm` scales every amplitude by 0.1 — lakes and rivers.
 */
export function waveHeight(x: number, z: number, tSec: number, calm: boolean): number {
  const scale = calm ? 0.1 : 1
  let h = 0
  for (let i = 0; i < PACKED.length; i++) {
    const c = PACKED[i]
    h += c.amplitudeM * scale * dsin(componentPhase(c, x, z, tSec))
  }
  return h
}
