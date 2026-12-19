// spec: CITY-WORLD-R123
export type MapState = 'ready' | 'navigating'

export function rollMap(state: MapState, current: number, candidate: number) {
  if (state !== 'ready') throw new Error('INVALID_MAP_EVENT')
  return { state: 'navigating' as const, seed: candidate === current ? (candidate + 1) >>> 0 : candidate }
}
