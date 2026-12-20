// spec: CITY-WORLD-R128
import { type Stores,readStores } from './goods.js'
// spec: CITY-WORLD-R126
// spec: CITY-WORLD-R127
import { restoreCouncils,type Council } from './councils.js'
import { readFreight, type Freight } from './freight.js'
import { buildRegion } from './region.js'
// spec: CITY-WORLD-R124
import { streetPlan, terrainExit } from './district-roads.js'
// spec: CITY-WORLD-R122
import { founding, type Campaign } from './first-settlement.js'
import { mulberry32 } from '../core/prng.js'
import { initialSettlementEconomy, readSettlementEconomy, type SettlementEconomy } from './settlement-economy.js'
import { createSurfaceFrame, type generateStarterSystem } from './starter-world.js'

export type BodyVector = readonly [number, number, number]
export type GroundPoint = readonly [eastM: number, southM: number]
type Ground = Pick<ReturnType<typeof generateStarterSystem>, 'home' | 'terrainPhase' | 'site' | 'elevationAt'>

export interface Settlement extends Campaign {
  version: 1 | 2 | 3
  exit?: number
  id: string
  planetId: string
  direction: BodyVector
  economy: SettlementEconomy
  councils?:Council[]
  stores?:Stores
  freight?: Freight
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

export function claimAddress(record: Settlement) {
  return record.planetId + '/' + record.direction.map(n => n.toFixed(6)).join('/')
}

export function getSettlementLayout(record: Settlement) {
  const seed = settlementSeed(record.planetId, record.direction)
  const random = mulberry32(seed)
  const plan = record.version === 3 ? streetPlan(seed, record.exit ?? 0, record.works.includes('road')) : undefined
  const offset = (random() - .5) * 12
  const curve = (random() - .5) * .13
  const reference = (east: number, south: number): GroundPoint => plan ? [east, south + (Math.abs(south) < 40 ? plan.main(east) : 0)] : [east + south * curve, south + offset * east / 105]
  // Only version one saves use the original parcel table and its random stream.
  const lots: SettlementParcel[] = record.version !== 1 ? [] : foundingParcels.map(parcel => ({
    anchor: reference(parcel.anchor[0] + (random() - .5) * 2.5, parcel.anchor[1] + (random() - .5) * 2.5),
    width: parcel.width * (.88 + random() * .18),
    depth: parcel.depth * (.88 + random() * .18),
    floors: parcel.civic ? parcel.floors : Math.max(1, parcel.floors + (random() > .8 ? 1 : 0)),
    civic: parcel.civic,
  }))
  if (record.version !== 1) {
    // Pack frontages outwards from the crossing. Reserve a corridor for growth on each side.
    for (const face of [-1, 1]) for (const side of [-1, 1]) {
      let edge = 14 + random() * 5
      while (edge < 95) {
        const civic = !lots.length
        const width = civic ? 25 : 11 + random() * 8
        if (edge + width > (plan ? 94 : 105)) break
        const depth = civic ? 17 : 10 + random() * 7
        const east = side * (edge + width / 2)
        const south = face * ((plan ? 12 : 14) + depth / 2 + random() * (plan ? 3 : 5))
        lots.push({ anchor: reference(east, south), width, depth,
          floors: civic ? 2 : 1 + Math.floor(random() * 4), civic })
        edge += width + 4 + random() * 6
      }
    }
  }
  if (plan) {
    // Infill along existing roads only. Reserve the future right of way and the farm and utility corridors.
    const reserved = streetPlan(seed, record.exit ?? 0, true).edges
    for (const [a,b] of streetPlan(seed, record.exit ?? 0, false).edges) {
      if (a[1] > -40 || b[1] > -40 || Math.abs(a[0] - b[0]) < 15) continue
      const n = Math.floor(Math.abs(a[0] - b[0]) / 14)
      for (let i = 0; i < n; i++) for (const side of [-1, 1]) {
        const t = (i + .5) / n
        const x = a[0] + (b[0] - a[0]) * t
        const z = a[1] + (b[1] - a[1]) * t + side * 15
        if (Math.abs(x) < 48 || z < -100 || z > -48) continue
        if (lots.some(l => Math.abs(l.anchor[0] - x) < l.width / 2 + 8 && Math.abs(l.anchor[1] - z) < l.depth / 2 + 8)) continue
        if (reserved.some(([[u,v],[r,s]]) => {
          const dx = r - u, dz = s - v
          const k = Math.max(0, Math.min(1, ((x-u)*dx + (z-v)*dz) / (dx*dx + dz*dz)))
          return Math.hypot(u + k*dx - x, v + k*dz - z) < 13
        })) continue
        lots.push({ anchor: [x,z], width: 11, depth: 10, floors: random() < .63 ? 1 : 3, civic: false })
      }
    }
  }
  record.economy.builds.forEach((use, index) => {
    const side = index % 2 ? -1 : 1
    const segment = Math.floor(index / 2)
    const spacing = record.version === 1 ? 20 : 19.5
    const south = (segment < 3 ? -1 : 1) * ((record.version === 1 ? 56 : 53) + (segment % 3) * spacing)
    lots.push({
      anchor: reference(side * (23 + random() * 3), south),
      width: use === 'farm' ? 26 : 15 + random() * 4,
      depth: use === 'farm' ? 17 : 13 + random() * 3,
      floors: use === 'housing' ? 3 : 1,
      civic: false, use,
    })
  })
  if (plan) return { streets: plan.edges, parcels: lots }
  const roads = streets.map(([from, to]) => [reference(...from), reference(...to)] as const)
  if (record.works.includes('road')) {
    const end = record.version === 1 ? -105 : -111
    roads[2] = [reference(0, end), reference(0, 0)]
    for (const side of [-1, 1]) roads.push([reference(0, end), reference(side * 88, end)])
  }
  return { streets: roads, parcels: lots }
}

function unit(point: BodyVector): BodyVector {
  const length = Math.hypot(...point)
  return [point[0] / length, point[1] / length, point[2] / length]
}

export function makeSettlementSite(world: Ground, direction: BodyVector) {
  const anchor = unit(direction)
  const height = world.elevationAt(anchor)
  const atRadius = (normal: BodyVector, radius: number): BodyVector =>
    [normal[0] * radius, normal[1] * radius, normal[2] * radius]
  const bodyPoint = atRadius(anchor, world.home.radiusM + Math.max(0, height))
  const frame = createSurfaceFrame(bodyPoint)
  const directionAt = (east: number, south: number) => unit(frame.toBody([east, 0, south]))
  const elevationAt = (east: number, south: number) => world.elevationAt(directionAt(east, south))
  const localSurfaceAt = (east: number, south: number, lift = 0) => {
    const directionAtPoint = directionAt(east, south)
    const radius = world.home.radiusM + Math.max(0, world.elevationAt(directionAtPoint)) + lift
    return frame.toLocal(atRadius(directionAtPoint, radius))
  }
  return { anchor, bodyPoint, frame, height, directionAt, elevationAt, localSurfaceAt }
}

export function validateSettlement(world: Ground, direction: BodyVector, version: Settlement['version'] = 3) {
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
    ...founding(), works: ['road'], version, ...(version === 3 ? { exit: terrainExit(site.elevationAt) } : {}), id: '', planetId: world.home.id, direction: site.anchor, economy: initialSettlementEconomy(),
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
  // spec: CITY-RENDER-R016
  if (preferred && preference === 'coastal') {
    const site = makeSettlementSite(world, preferred)
    for (const [x,z] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      let dry = 0, wet = 140000
      if (site.elevationAt(x * wet, z * wet) >= 0) continue
      for (let i = 0; i < 20; i++) {
        const d = (dry + wet) / 2
        if (site.elevationAt(x*d,z*d) > 0) dry = d
        else wet = d
      }
      for (const setback of [145, 180, 230, 360, 500]) {
        const candidate = site.directionAt(x * (dry - setback), z * (dry - setback))
        if (!validateSettlement(world,candidate)) return candidate
      }
    }
  }
  return preferred
}

export function createSettlement(world: Ground, direction: BodyVector, mayor = 'Rowan', version: Settlement['version'] = 3): Settlement {
  const reason = validateSettlement(world, direction, version)
  if (reason) throw new Error(reason)
  const anchor = unit(direction)
  return { ...founding(mayor), version, ...(version === 3 ? { exit: terrainExit(makeSettlementSite(world, anchor).elevationAt) } : {}), id: `${world.home.id}/settlement/0`, planetId: world.home.id, direction: anchor,
    economy: initialSettlementEconomy(settlementSeed(world.home.id, anchor)) }
}

export function parseSettlement(world: Ground, serialised: string | null): Settlement | undefined {
  if (!serialised) return undefined
  try {
    const value: unknown = JSON.parse(serialised)
    if (!value || typeof value !== 'object') return undefined
    const data = value as Partial<Settlement>
    if ((data.version !== 1 && data.version !== 2 && data.version !== 3) || data.planetId !== world.home.id ||
        !Array.isArray(data.direction) || data.direction.length !== 3 ||
        !data.direction.every(component => typeof component === 'number' && Number.isFinite(component)) ||
        Math.abs(Math.hypot(...data.direction) - 1) > 0.00001) return undefined
    const restored = createSettlement(world, data.direction as unknown as BodyVector, undefined, data.version)
    if (data.version !== 1 || data.council !== undefined) {
      if (typeof data.mayor !== 'string' || !data.mayor.trim() || data.mayor.length > 32 ||
          (data.council !== 'manual' && data.council !== 'governor') ||
          (data.charter !== 'unvisited' && data.charter !== 'visited' && data.charter !== 'earned') ||
          !Array.isArray(data.works) || new Set(data.works).size !== data.works.length ||
          !data.works.every(work => work === 'road' || work === 'water')) return undefined
      Object.assign(restored, { mayor: data.mayor, council: data.council, charter: data.charter, works: data.works })
    }
    if (data.economy) restored.economy = readSettlementEconomy(data.economy)
    if(data.stores!==undefined) restored.stores=readStores(data.stores)
    if (data.freight !== undefined || data.councils !== undefined) {
      if (!restored.works.includes('road')) return undefined
      const cities = buildRegion(claimAddress(restored),getSettlementLayout(restored).streets,makeSettlementSite(world,restored.direction).elevationAt)
      if(data.freight!==undefined) restored.freight = readFreight(data.freight,cities,restored.economy.day)
      if(data.councils!==undefined) restoreCouncils(restored,cities,data.councils)
    }
    return restored
  } catch {
    return undefined
  }
}
