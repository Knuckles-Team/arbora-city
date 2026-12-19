// spec: CITY-RENDER-R017
// Absolute presentation time also handles skipped frames and hidden tabs.
export function journey(seconds: number, run: number, wait: number) {
  if (!(seconds >= 0 && run > 0 && wait > 0)) throw new Error('INVALID_LIFE_EVENT')
  const half = run + wait
  const phase = seconds % (half * 2)
  if (phase < run) return 'outbound'
  if (phase < half) return 'visiting'
  return phase < half + run ? 'returning' : 'home'
}

export function buildingStage(elapsed: number) {
  if (!(elapsed >= 0)) throw new Error('INVALID_LIFE_EVENT')
  return elapsed < 2 ? 'foundation' : elapsed < 9 ? 'frame' : 'occupied'
}
