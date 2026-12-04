/**
 * @file digest.ts
 * @description `stateDigest` (CITY-RUNTIME-R002.2): the 64-bit FNV-1a hash, as
 * 16 hex digits, of a canonical encoding of the simulation state: characters
 * and buildings sorted by id, positions rounded to 1 mm as integers, every
 * state field, the scene effects and the clock.
 */
// spec: CITY-RUNTIME-R002.2
import { sceneEffects } from '../core/effects'
import { world } from '../core/sim'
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
const byId = (a: { id: string }, b: { id: string }): number => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)

/** The canonical encoding the digest hashes. */
export function canonicalState(state: { world: typeof world; effects: typeof sceneEffects } = { world, effects: sceneEffects }): string {
  const w = state.world
  const parts: string[] = [`c${mm(w.clock)}`, `d${w.day}`, `a${mm(w.absGameS)}`, `m${w.activity}`]
  const stats = w.stats
  parts.push(`s${stats.knowledge},${stats.toolCalls},${stats.tasksDone},${stats.incidents},${stats.approvals},${stats.dispatches}`)
  for (const c of [...w.characters].sort(byId)) {
    parts.push(`C${c.id}|${c.state}|${mm(c.pos.x)}|${mm(c.pos.z)}|${c.task?.id ?? '-'}|${c.visible ? 1 : 0}`)
  }
  for (const b of Object.values(w.buildings).sort(byId)) parts.push(`B${b.id}|${b.online ? 1 : 0}|${b.visits}`)
  for (const t of w.tasks) parts.push(`T${t.id}|${t.state}`)
  for (const [id, size] of [...state.effects.fires].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))) parts.push(`F${id}|${size}`)
  parts.push(`E${JSON.stringify(state.effects.forms)}`)
  return parts.join(';')
}

/**
 * The state digest of the running simulation: the city world and the scene effects, and, when the worker has
 * physics actors, their state (CITY-RUNTIME-R002.2). The worker and `replay` both call it, never the main thread.
 */
export function stateDigest(physics?: SimState, state?: { world: typeof world; effects: typeof sceneEffects }): string {
  return fnv1a64(physics ? `${canonicalState(state)}|${simCanonical(physics)}` : canonicalState(state))
}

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
