// spec: CITY-RENDER-R016
import type { GroundPoint } from './settlement.js'
import { mulberry32 } from '../core/prng.js'

export function shoreStep(state: 'bank' | 'bridge', event: 'enter' | 'leave') {
  if (state === 'bank' && event === 'enter') return 'bridge'
  if (state === 'bridge' && event === 'leave') return 'bank'
  throw new Error('INVALID_SHORE_EVENT')
}

export function catchment(edges: readonly (readonly [GroundPoint, GroundPoint])[], exit: number) {
  const [a,b] = edges.find(([a,b]) => a[0] < -95 && a[1] <= 68 && b[1] > 68)!
  const rng = mulberry32(Math.round(a[1] * 10000) ^ exit)
  const phase = rng() * 6
  const drift = (b[0] - a[0]) / (b[1] - a[1])
  const bridgeX = a[0] + drift * (68 - a[1])
  function mid(x: number) {
    const d = Math.max(0, -x - 115)
    return 68 + Math.min(1,d / 28) * (18 * Math.sin(d / 23 + phase) + 8 * Math.sin(d / 11))
  }
  function width(x: number) {
    if (x >= -49 || x <= -285) return 0
    const lake = Math.sqrt(Math.max(0, 1 - ((x + 70) / 21) ** 2))
    const mouth = Math.sqrt(Math.max(0, 1 - ((x + 216) / 69) ** 2))
    return Math.max(lake * 17, mouth * (31 + 6 * Math.cos(x / 6)), x > -70 || x < -216 ? 0 : 5.2 + Math.cos(x / 9))
  }
  function surface(x: number, z: number) {
    if (Math.abs(z - mid(x)) >= width(x)) return 'bank'
    if (Math.abs(x - bridgeX - (z - 68) * drift) < 5.8) return 'bridge'
    if (x >= -73 && x <= -69 && z >= 76) return 'pier'
    return 'water'
  }
  return { mid, width, bridgeX, drift, surface, blocked: (x: number, z: number) => surface(x,z) === 'water' }
}
