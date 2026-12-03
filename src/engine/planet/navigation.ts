/** Logarithmic distance keeps zoom responsive from astronomical units to metres. */
export function createWorldNavigation(initialDistanceM: number, minimumDistanceM: number, maximumDistanceM: number) {
  const min = Math.log(minimumDistanceM)
  const max = Math.log(maximumDistanceM)
  let current = Math.log(initialDistanceM)
  let target = current
  return {
    get distanceM() { return Math.exp(current) },
    get fraction() { return (current - min) / (max - min) },
    zoom(delta: number) {
      target = Math.min(max, Math.max(min, target + delta))
    },
    seek(fraction: number) {
      target = min + Math.min(1, Math.max(0, fraction)) * (max - min)
    },
    update(seconds: number, immediate = false) {
      current += (target - current) * (immediate ? 1 : -Math.expm1(-18 * seconds))
      if (Math.abs(target - current) < 0.00001) current = target
      return current !== target
    },
  }
}
