import { mulberry32 } from '../core/prng.js'

export const LIGHT_YEAR_M = 9_460_730_472_580_800
export const GALAXY_RADIUS_LY = 42_000

export type GalaxyType = 'Spiral' | 'Barred spiral' | 'Elliptical' | 'Lenticular' | 'Irregular'
const types: readonly GalaxyType[] = ['Spiral', 'Barred spiral', 'Elliptical', 'Lenticular', 'Irregular']
const starCount = 4096

export interface AtlasStar {
  index: number
  positionLy: readonly [number, number, number]
  warmth: number
}

/** A bounded atlas catalog. Selecting a point resolves its system by index. */
export function generateGalaxy(seed: number) {
  const morphology = mulberry32(seed ^ 0xb45521)
  const type = types[Math.floor(morphology() * types.length)]
  // spec: CITY-COSMOS-R014
  const arms = 2 + Math.floor(morphology() * 3)
  const winding = (morphology() < .5 ? -1 : 1) * (2.5 + morphology() * 4)
  const scatter = .18 + morphology() * .36
  const stars = Array.from({ length: starCount }, (_, index): AtlasStar => {
    const random = mulberry32(seed ^ Math.imul(index + 1, 0x9e3779b9))
    const radial = random()
    const jitter = random() + random() - 1
    const vertical = random() + random() - 1
    const warmth = random()
    const radius = GALAXY_RADIUS_LY * Math.pow(radial, 1.4)
    let angle = random() * 2 * Math.PI
    let xScale = 1
    let zScale = 1
    let height = vertical * GALAXY_RADIUS_LY * (0.04 + 0.13 * (1 - radial) ** 8)
    if (type === 'Spiral' || type === 'Barred spiral') {
      if (index % 5 !== 0 && radius > GALAXY_RADIUS_LY * 0.08) {
        const arm = 2 * Math.PI * (index % arms) / arms
        angle = arm + radius / GALAXY_RADIUS_LY * winding + jitter * scatter
      }
      if (type === 'Barred spiral' && radius < GALAXY_RADIUS_LY * 0.24) zScale = 0.33
    } else if (type === 'Elliptical') {
      height *= 3
      zScale = 0.7
    } else if (type === 'Lenticular') {
      height *= 0.7
    } else {
      xScale = 0.85 + 0.2 * Math.sin(angle * 3)
      zScale = 0.75 + 0.24 * Math.cos(angle * 5)
    }
    const positionLy = [Math.cos(angle) * radius * xScale, height, Math.sin(angle) * radius * zScale] as const
    return { index, positionLy, warmth }
  })
  // Place the home system on a visible outer part of the galaxy.
  const home = mulberry32(seed ^ 0x42b168d)
  const homeAngle = home() * Math.PI * 2
  const homeRadius = (0.31 + home() * 0.38) * GALAXY_RADIUS_LY
  stars[0] = { index: 0, positionLy: [Math.cos(homeAngle) * homeRadius, 0, Math.sin(homeAngle) * homeRadius], warmth: 0.5 }
  return { type, arms, stars }
}
