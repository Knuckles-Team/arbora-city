// spec: CITY-WORLD-R124
import { mulberry32 } from '../core/prng.js'
import type { GroundPoint } from './settlement.js'

type Stage = 'survey' | 'open' | 'linked'
export function roadStep(state: Stage, event: 'build' | 'extend'): Stage {
  if (state === 'survey' && event === 'build') return 'open'
  if (state === 'open' && event === 'extend') return 'linked'
  throw new Error('INVALID_ROADS_EVENT')
}

// Find the gentlest exit from the civic basin. Ties are resolved in survey order.
export function terrainExit(height: (x: number, z: number) => number) {
  let best = Infinity, exit = 0
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? 1 : -1, z = i < 2 ? -1 : 1
    let rise = 0
    for (let k = 1; k <= 5; k++) {
      rise += Math.abs(height(x * 110, z * k * 22) - height(x * 110, z * (k - 1) * 22))
    }
    if (rise < best) { best = rise; exit = i }
  }
  return exit
}

export function streetPlan(seed: number, exit: number, extended: boolean) {
  const rng = mulberry32(seed ^ 0x3a93bc)
  let stage = roadStep('survey', 'build')
  const edges: (readonly [GroundPoint, GroundPoint])[] = []
  const link = (a: GroundPoint, b: GroundPoint) => edges.push([a,b])
  const grid = rng() < .32
  const amplitude = grid ? 0 : 2 + rng() * 2
  const knots = Array.from({ length: 9 }, (_, i) => i === 4 ? 0 : (rng() * 2 - 1) * amplitude)
  function main(x: number) {
    const index = Math.min(7, Math.max(0, Math.floor(x / 27.5) + 4))
    return knots[index] + (knots[index + 1] - knots[index]) * (x / 27.5 + 4 - index)
  }
  const center: GroundPoint = [0, 0]
  const outlets: GroundPoint[] = []
  const poles: GroundPoint[] = []
  for (const side of [-1, 1]) {
    let a = center
    for (let k = 1; k <= 4; k++) {
      const x = side * k * 27.5
      const b: GroundPoint = [x, main(x)]
      link(a,b)
      a = b
    }
    outlets.push(a)
  }
  for (const side of [-1, 1]) {
    let a = center
    for (const d of [35, 74, 110]) {
      const b: GroundPoint = [(rng() - .5) * amplitude, side * d]
      link(a,b)
      a = b
    }
    poles.push(a)
  }
  if (extended) stage = roadStep(stage, 'extend')
  // Quadrants share vertices with both arterial chains. Lots end at 94 m.
  for (let q = 0; q < 4; q++) {
    const sx = q % 2 ? 1 : -1, sz = q < 2 ? -1 : 1
    const built = q === 2 || q === exit || q === seed % 2 || stage === 'linked'
    const bend = grid ? 0 : rng() * 12 - 6
    const span = 48 + rng() * 12
    const type = rng()
    if (!built) continue
    let prev = outlets[q % 2]
    const node = (x: number, z: number) => {
      const next: GroundPoint = [x * sx, z * sz]
      link(prev, next)
      prev = next
    }
    node(110 + bend * .4, span)
    const fork = prev
    if (type < .52 && q < 2 && q !== exit) {
      node(77 + bend, span + 4)
      node(57, 77 + bend)
      if (type < .24) node(57, 104)
      continue
    }
    if (q === 3 && type < .47) {
      node(109, 90)
      node(70, 93)
      continue
    }
    if (grid) node(110, 110)
    else {
      node(104 + bend, 85)
      node(81 + bend, 105)
    }
    node(49, 110)
    link(prev, poles[q < 2 ? 0 : 1])
    if (q >= 2) continue
    prev = fork
    if (type < .45) {
      node(75, span + bend)
      node(54, 73)
      node(49, 110)
    } else {
      node(85, 74 + bend)
      if (type < .82) node(54, 78)
    }
  }
  return { edges, main, stage }
}
