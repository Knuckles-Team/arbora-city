import { mulberry32 } from '../core/prng.js'
import { initialSettlementEconomy, readSettlementEconomy, type SettlementEconomy } from './settlement-economy.js'
import { createSurfaceFrame, generateStarterSystem, terrainHeight } from './starter-world.js'

export type BodyVector = readonly [number, number, number]
export type GroundPoint = readonly [eastM: number, southM: number]
type Ground = Pick<ReturnType<typeof generateStarterSystem>, 'home' | 'terrainPhase' | 'site'>

export interface Settlement {
  version: 1
  id: string
  planetId: string
  direction: BodyVector
  economy: SettlementEconomy
}

const claimRadiusM = 120
const footprintStepM = 15
export const streets: readonly (readonly [GroundPoint, GroundPoint])[] = [
  [[-105, 0], [0, 0]],
  [[0, 0], [105, 0]],
  [[0, -105], [0, 0]],
  [[0, 0], [0, 105]],
]

const foundingParcels = [
  { anchor: [-35, -29], width: 25, depth: 17, floors: 2, civic: true },
  { anchor: [26, -23], width: 13, depth: 12, floors: 2, civic: false },
  { anchor: [52, -29], width: 16, depth: 17, floors: 3, civic: false },
  { anchor: [79, -24], width: 14, depth: 11, floors: 1, civic: false },
  { anchor: [-24, 25], width: 13, depth: 12, floors: 1, civic: false },
  { anchor: [-51, 30], width: 18, depth: 15, floors: 2, civic: false },
  { anchor: [-79, 28], width: 13, depth: 14, floors: 2, civic: false },
  { anchor: [28, 23], width: 16, depth: 13, floors: 1, civic: false },
  { anchor: [55, 27], width: 15, depth: 16, floors: 2, civic: false },
  { anchor: [79, 32], width: 18, depth: 18, floors: 3, civic: false },
] as const

export interface SettlementParcel {
  anchor: GroundPoint
  width: number
  depth: number
  floors: number
  civic: boolean
  use?: 'farm' | 'housing' | 'workshop'
}

function settlementSeed(planetId: string, direction: BodyVector) {
  let seed = 2166136261
  const address = `${planetId}/${direction.map(x => x.toFixed(6)).join('/')}`
  for (const char of address) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619)
  return seed >>> 0
}

export function getSettlementLayout(record: Settlement) {
  const seed = settlementSeed(record.planetId, record.direction)
  const random = mulberry32(seed)
  const offset = (random() - .5) * 12
  const curve = (random() - .5) * .13
  const reference = (east: number, south: number): GroundPoint => [east + south * curve, south + offset * east / 105]
  const lots: SettlementParcel[] = foundingParcels.map(parcel => ({
    anchor: reference(parcel.anchor[0] + (random() - .5) * 2.5, parcel.anchor[1] + (random() - .5) * 2.5),
    width: parcel.width * (.88 + random() * .18),
    depth: parcel.depth * (.88 + random() * .18),
    floors: parcel.civic ? parcel.floors : Math.max(1, parcel.floors + (random() > .8 ? 1 : 0)),
    civic: parcel.civic,
  }))
  record.economy.builds.forEach((use, index) => {
    const side = index % 2 ? -1 : 1
    const segment = Math.floor(index / 2)
    const south = (segment < 3 ? -1 : 1) * (56 + (segment % 3) * 20)
    lots.push({
      anchor: reference(side * (23 + random() * 3), south),
      width: use === 'farm' ? 26 : 15 + random() * 4,
      depth: use === 'farm' ? 17 : 13 + random() * 3,
      floors: use === 'housing' ? 3 : 1,
      civic: false, use,
    })
  })
  return { streets: streets.map(([from, to]) => [reference(...from), reference(...to)] as const), parcels: lots }
}

function unit(point: BodyVector): BodyVector {
  const length = Math.hypot(...point)
  return [point[0] / length, point[1] / length, point[2] / length]
}

export function makeSettlementSite(world: Ground, direction: BodyVector) {
  const anchor = unit(direction)
  const height = terrainHeight(anchor, world.terrainPhase)
  const atRadius = (normal: BodyVector, radius: number): BodyVector =>
    [normal[0] * radius, normal[1] * radius, normal[2] * radius]
  const bodyPoint = atRadius(anchor, world.home.radiusM + Math.max(0, height))
  const frame = createSurfaceFrame(bodyPoint)
  const directionAt = (east: number, south: number) => unit(frame.toBody([east, 0, south]))
  const elevationAt = (east: number, south: number) => terrainHeight(directionAt(east, south), world.terrainPhase)
  const localSurfaceAt = (east: number, south: number, lift = 0) => {
    const directionAtPoint = directionAt(east, south)
    const radius = world.home.radiusM + Math.max(0, terrainHeight(directionAtPoint, world.terrainPhase)) + lift
    return frame.toLocal(atRadius(directionAtPoint, radius))
  }
  return { anchor, bodyPoint, frame, height, elevationAt, localSurfaceAt }
}

export function validateSettlement(world: Ground, direction: BodyVector) {
  if (!direction.every(Number.isFinite) || Math.hypot(...direction) < 0.5) return 'Choose a position on the globe.'
  const site = makeSettlementSite(world, direction)
  if (site.height <= 0) return 'Choose dry land to found a settlement.'
  let minimum = Infinity
  let maximum = -Infinity
  for (let east = -claimRadiusM; east <= claimRadiusM; east += footprintStepM) {
    for (let south = -claimRadiusM; south <= claimRadiusM; south += footprintStepM) {
      const height = site.elevationAt(east, south)
      minimum = Math.min(minimum, height)
      maximum = Math.max(maximum, height)
    }
  }
  if (minimum <= 0) return 'The site straddles the shoreline. Pick a dry footprint farther inland.'
  if (maximum - minimum > 18) return 'The starter streets need a gentler grade across this footprint.'
  const roadLayout = getSettlementLayout({
    version: 1, id: '', planetId: world.home.id, direction: site.anchor, economy: initialSettlementEconomy(),
  })
  for (const [[fromX, fromZ], [toX, toZ]] of roadLayout.streets) {
    const run = Math.hypot(toX - fromX, toZ - fromZ) / 8
    let previous = site.elevationAt(fromX, fromZ)
    for (let step = 1; step <= 8; step++) {
      const next = site.elevationAt(fromX + (toX - fromX) * step / 8, fromZ + (toZ - fromZ) * step / 8)
      if (Math.abs(next - previous) / run > 0.08) return 'The starter streets exceed an 8% grade.'
      previous = next
    }
  }
  return null
}

/** An initial, terrain-only survey. Coastal affinity is independent of claim validation. */
export function recommendSettlement(world: Ground, preference: 'coastal' | 'inland') {
  const choices: BodyVector[] = [world.site.direction]
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < 384; i++) {
    const y = 1 - 2 * (i + 0.5) / 384
    const width = Math.sqrt(1 - y * y)
    const angle = i * goldenAngle + world.terrainPhase
    choices.push([Math.cos(angle) * width, y, Math.sin(angle) * width])
  }
  let preferred: BodyVector | undefined
  let highest = -Infinity
  for (const candidate of choices) {
    const site = makeSettlementSite(world, candidate)
    if (site.height <= 0) continue
    const coastSamples = [
      site.elevationAt(-140000, 0), site.elevationAt(140000, 0),
      site.elevationAt(0, -140000), site.elevationAt(0, 140000),
    ]
    const water = coastSamples.filter(height => height < 0).length
    const score = preference === 'coastal'
      ? ((water > 0 ? 3 : 0) + (water > 0 && water < 4 ? 1 : 0)) - Math.abs(site.height - 34) / 420
      : (water === 0 ? 4 : 0) - Math.abs(site.height - 260) / 900
    if (score <= highest || validateSettlement(world, candidate)) continue
    highest = score
    preferred = candidate
  }
  return preferred
}

export function createSettlement(world: Ground, direction: BodyVector): Settlement {
  const reason = validateSettlement(world, direction)
  if (reason) throw new Error(reason)
  const anchor = unit(direction)
  return { version: 1, id: `${world.home.id}/settlement/0`, planetId: world.home.id, direction: anchor,
    economy: initialSettlementEconomy(settlementSeed(world.home.id, anchor)) }
}

export function parseSettlement(world: Ground, serialised: string | null): Settlement | undefined {
  if (!serialised) return undefined
  try {
    const value: unknown = JSON.parse(serialised)
    if (!value || typeof value !== 'object') return undefined
    const data = value as Partial<Settlement>
    if (data.version !== 1 || data.planetId !== world.home.id ||
        !Array.isArray(data.direction) || data.direction.length !== 3 ||
        !data.direction.every(component => typeof component === 'number' && Number.isFinite(component)) ||
        Math.abs(Math.hypot(...data.direction) - 1) > 0.00001) return undefined
    const restored = createSettlement(world, data.direction as unknown as BodyVector)
    return { ...restored, economy: data.economy ? readSettlementEconomy(data.economy) : restored.economy }
  } catch {
    return undefined
  }
}
