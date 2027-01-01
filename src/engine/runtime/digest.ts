/**
 * @file digest.ts
 * @description `simStateDigest` (CITY-RUNTIME-R002.2): the 64-bit FNV-1a hash,
 * as 16 hex digits, of a canonical encoding of the simulation state.
 */
// part of the open row CITY-RUNTIME-R002.2
import type { SimState } from './step'

/** The 64-bit FNV-1a hash of `text`, as 16 hex digits. */
export function fnv1a64(text: string): string {
  let h = 0xcbf29ce484222325n
  for (let i = 0; i < text.length; i++) {
    h ^= BigInt(text.charCodeAt(i))
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn
  }
  return h.toString(16).padStart(16, '0')
}

const mm = (v: number): number => Math.round(v * 1000)
const micro = (v: number): number => Math.round(v * 1e6)

/**
 * The digest of a `SimState` (CITY-RUNTIME-R002.2): actors sorted by id, positions rounded to 1 mm as integers,
 * quaternions to 1e-6, velocities to 1 mm/s, then the held controls, the clock and the generator state.
 */
export function simStateDigest(state: SimState): string {
  return fnv1a64(simCanonical(state))
}

/** The canonical encoding of a `SimState`. */
function simCanonical(state: SimState): string {
  const parts: string[] = [`t${state.tick}`, `r${state.rng >>> 0}`, `c${mm(state.clockS)}`, `v${state.speed}`]
  const w = state.weather
  parts.push(`W${w.state}|${w.from}|${mm(w.blendStartS)}|${w.rng >>> 0}|${mm(w.nextChangeS)}|${w.held ? 1 : 0}|${w.changes}`)
  for (const a of [...state.actors].sort((x, y) => x.id - y.id)) {
    parts.push(
      `A${a.id}|${a.kind}|${a.position.map(mm).join(',')}|${a.rotation.map(micro).join(',')}|${a.velocity.map(mm).join(',')}`,
    )
  }
  for (const c of [...state.controls].sort((x, y) => x.id - y.id)) parts.push(`K${c.id}|${JSON.stringify(c.control)}`)
  return parts.join(';')
}
