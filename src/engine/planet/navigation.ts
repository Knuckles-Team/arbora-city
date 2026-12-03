/** Logarithmic distance keeps zoom responsive from astronomical units to metres. */
export function createWorldNavigation(initialDistanceM: number, minimumDistanceM: number, maximumDistanceM: number) {
  const min = Math.log(minimumDistanceM)
  const max = Math.log(maximumDistanceM)
  let current = Math.log(initialDistanceM)
  let target = current
  return {
    get distanceM() { return Math.exp(current) },
    get fraction() { return (current - min) / (max - min) },
    zoom(delta: number, floorM = minimumDistanceM) {
      target = Math.min(max, Math.max(Math.log(floorM), target + delta))
    },
    seek(fraction: number, floorM = minimumDistanceM) {
      target = Math.max(Math.log(floorM), min + Math.min(1, Math.max(0, fraction)) * (max - min))
    },
    focus(distanceM: number) {
      target = Math.min(max, Math.max(min, Math.log(distanceM)))
    },
    update(seconds: number, immediate = false) {
      current += (target - current) * (immediate ? 1 : -Math.expm1(-18 * seconds))
      if (Math.abs(target - current) < 0.00001) current = target
      return current !== target
    },
  }
}
