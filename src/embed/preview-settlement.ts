// spec: CITY-WORLD-R126
import { freightMarker } from './preview-freight.js'
import { claimAddress } from '../engine/planet/settlement.js'
// spec: CITY-WORLD-R125
import { buildRegion } from '../engine/planet/region.js'
import { drawRegion } from './preview-region.js'
// spec: CITY-RENDER-R018
import { particleLimit, type Forecast } from '../engine/planet/district-weather.js'
// spec: CITY-RENDER-R017
import { buildingStage, journey } from '../engine/planet/district-life.js'
// spec: CITY-RENDER-R016
import { catchment } from '../engine/planet/district-shore.js'
import { riverSheet } from './preview-shore.js'
// spec: CITY-RENDER-R015
import { climates, regionalStyle } from '../engine/planet/district-biome.js'
// spec: CITY-WORLD-R124
// spec: CITY-RENDER-R013
import { bakePrototype, districtShadows, grove, sceneryStream } from './district-scenery.js'
// spec: CITY-WORLD-R122
import { loadFamily } from '../engine/kit/load.js'
// spec: CITY-WORLD-R142
import { familySuffix, findFamily, footprintOf, bakeLodLevel, selectDistrictFamilies,
  type DistrictSelection, type KitCatalog } from './district-placement.js'
import * as THREE from 'three'
import { getSettlementLayout, makeSettlementSite, type Settlement } from '../engine/planet/settlement.js'
import { civicEntrance, civicFurniture, civicWalls } from '../engine/planet/settlement-walk.js'
import type { generateStarterSystem } from '../engine/planet/starter-world.js'

// spec: CITY-WORLD-R142
// The built kit catalog is the only source of placeable families; vite serves every family glb so a
// family the catalog names can be drawn without a renderer change. Shared buffers live for the preview session.
const catalogFiles = import.meta.glob<KitCatalog>('/build/kit/catalog.json', { eager: true, import: 'default' })
const assetUrls = import.meta.glob<string>('/build/kit/**/*.glb', { eager: true, query: '?url', import: 'default' })
const prototypes = new Map<string, THREE.BufferGeometry>()
let districtCatalog: KitCatalog | undefined
let districtSelection: DistrictSelection | undefined
export async function prepareDistrict(seed: number) {
  const catalog = Object.values(catalogFiles)[0]
  if (!catalog) throw new Error('District asset unavailable: /build/kit/catalog.json')
  const selection = selectDistrictFamilies(catalog, sceneryStream(`${seed}/district`))
  districtCatalog = catalog
  districtSelection = selection
  await Promise.all(selection.load.map(async family => {
    const url = assetUrls[`/build/kit/${family.file}`]
    if (!url) throw new Error('District asset unavailable: ' + family.file)
    const response = await fetch(url)
    if (!response.ok) throw new Error('District asset unavailable: ' + family.file)
    const asset = await loadFamily(await response.arrayBuffer())
    asset.scene.updateMatrixWorld(true)
    // spec: CITY-WORLD-R142 — heavy families bake their middle detail so the survey view stays in budget.
    // GLTFLoader sanitizes node names (dots stripped), so the LOD node is matched by its suffix.
    const level = bakeLodLevel(family)
    const node = asset.scene.children.find(child => child.name.endsWith(`lod${level}`))
    if (!node) throw new Error('District asset unavailable: ' + family.file)
    prototypes.set(familySuffix(family.id), bakePrototype(node))
  }))
  return prototypes.size
}

export function createSettlementLayer(world: ReturnType<typeof generateStarterSystem>, record: Settlement, construction = false) {
  const site = makeSettlementSite(world, record.direction)
  const { streets, parcels } = getSettlementLayout(record)
  const group = new THREE.Group()
  const origin = new THREE.Vector3(...site.bodyPoint)
  const up = origin.clone().normalize()
  const axis = (vector: [number, number, number]) =>
    new THREE.Vector3(...site.frame.toBody(vector)).sub(origin).normalize()
  group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(axis([1, 0, 0]), up, axis([0, 0, 1])))

  const address = claimAddress(record)
  const coastal = [[140000,0],[-140000,0],[0,140000],[0,-140000]].some(([x,z]) => site.elevationAt(x,z) < 0)
  const region = regionalStyle('survey', site.anchor[1], site.height, coastal, sceneryStream(address + '/moisture')())
  const style = climates[region]
  // spec: CITY-WORLD-R142 — the seeded selection this district drew from the catalog.
  const houses = districtSelection?.houses ?? []
  const props = districtSelection?.props ?? []
  const vehicles = districtSelection?.vehicles ?? []
  const houseDraws = new Set(houses.map(family => familySuffix(family.id)))
  const variants: THREE.BufferGeometry[] = []
  function localModel(id: string) {
    const source = prototypes.get(id)!
    if (!id.startsWith('house-') && !houseDraws.has(id) && !['apartment-rowhouse', 'farm-house'].includes(id)) return source
    const geometry = source.clone()
    const roofTint = new THREE.Color(style.roof), plaster = new THREE.Color(style.wall)
    const finishes: Uint8Array = source.userData.finishes
    const colour = geometry.attributes.color
    for (let i = 0; i < finishes.length; i++) {
      if (!finishes[i]) continue
      const tone = finishes[i] === 1 ? roofTint : plaster
      colour.setXYZ(i, tone.r, tone.g, tone.b)
    }
    variants.push(geometry)
    return geometry
  }
  const cities = record.works.includes('road') ? buildRegion(address, streets, site.elevationAt) : []
  const shipment = freightMarker(site)
  group.add(shipment.group)
  const network = cities.length ? drawRegion(cities,site) : undefined
  if (network) group.add(network.group)
  const random = sceneryStream(address + '/gardens')
  const shadows = districtShadows(site)
  group.add(shadows.mesh)
  const glass = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255]), 2, 1)
  glass.needsUpdate = true
  const kit = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .87,
    emissiveMap: glass, emissive: 0xffb55c, emissiveIntensity: 0 })
  const stone = new THREE.MeshStandardMaterial({ color: 0xe1d6be })
  const copper = new THREE.MeshStandardMaterial({ color: style.roof })
  const brass = new THREE.MeshStandardMaterial({ color: 0xe3a24f })
  const pavement = new THREE.MeshStandardMaterial({ color: 0x384756, side: THREE.DoubleSide, roughness: 0.95 })
  const lot = new THREE.MeshStandardMaterial({ color: style.paving, side: THREE.DoubleSide })
  const roof = new THREE.MeshStandardMaterial({ color: 0x994e37 })
  const farm = new THREE.MeshStandardMaterial({ color: 0x6d8046 })
  const shop = new THREE.MeshStandardMaterial({ color: 0x687987 })
  const walls = new THREE.MeshStandardMaterial({ color: 0xe3cba5, roughness: 0.82 })
  const civicMaterial = new THREE.MeshStandardMaterial({ color: 0xd9d7c8, roughness: 0.78 })
  const interior = new THREE.MeshStandardMaterial({ color: 0xb68255, roughness: 0.93 })
  const furniture = new THREE.MeshStandardMaterial({ color: 0x6c4435, roughness: 0.78 })
  const windows = new THREE.MeshStandardMaterial({ color: 0x28556b, emissive: 0xffa33a, roughness: 0.48 })
  const lampMaterial = new THREE.MeshStandardMaterial({ color: 0xdaab53, emissive: 0xff8b28 })
  const clockFace = new THREE.MeshBasicMaterial()
  const unitBox = new THREE.BoxGeometry(1, 1, 1)
  const signCanvas = document.createElement('canvas')
  signCanvas.width = 256
  signCanvas.height = 64
  const signContext = signCanvas.getContext('2d')!
  signContext.fillStyle = '#233342'
  signContext.fillRect(0, 0, 256, 64)
  signContext.fillStyle = '#ffe5ae'
  signContext.font = 'bold 30px sans-serif'
  signContext.textAlign = 'center'
  signContext.textBaseline = 'middle'
  signContext.fillText('CITY HALL', 128, 32)
  const signMap = new THREE.CanvasTexture(signCanvas)
  signMap.colorSpace = THREE.SRGBColorSpace
  const signMaterial = new THREE.MeshBasicMaterial({ map: signMap })
  const signGeometry = new THREE.PlaneGeometry(4.4, 1.1)
  const positions: number[] = []
  const indices: number[] = []

  for (const [[fromX, fromZ], [toX, toZ]] of streets) {
    const length = Math.hypot(toX - fromX, toZ - fromZ)
    const nx = (toZ - fromZ) / length * 3.5
    const nz = (fromX - toX) / length * 3.5
    const start = positions.length / 3
    for (let step = 0; step <= 16; step++) {
      const trim = 3.5 / length
      const startT = fromX === 0 && fromZ === 0 ? trim : 0
      const endT = toX === 0 && toZ === 0 ? 1 - trim : 1
      const t = THREE.MathUtils.lerp(startT, endT, step / 16)
      const x = THREE.MathUtils.lerp(fromX, toX, t)
      const z = THREE.MathUtils.lerp(fromZ, toZ, t)
      positions.push(...site.localSurfaceAt(x - nx, z - nz, 0.18), ...site.localSurfaceAt(x + nx, z + nz, 0.18))
      if (step > 0) {
        const i = start + (step - 1) * 2
        indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
      }
    }
  }
  const junction = positions.length / 3
  positions.push(...site.localSurfaceAt(-3.5, -3.5, 0.18), ...site.localSurfaceAt(-3.5, 3.5, 0.18),
    ...site.localSurfaceAt(3.5, -3.5, 0.18), ...site.localSurfaceAt(3.5, 3.5, 0.18))
  indices.push(junction, junction + 1, junction + 2, junction + 1, junction + 3, junction + 2)
  const roadGeometry = new THREE.BufferGeometry()
  roadGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  roadGeometry.setIndex(indices)
  roadGeometry.computeVertexNormals()
  group.add(new THREE.Mesh(roadGeometry, pavement))

  const boxes = new Map<THREE.Material, THREE.Matrix4[]>()
  const placements = new Map<string, THREE.Matrix4[]>()
  const rising = new Map<string, number[]>()
  let onSite = false
  function place(id: string, x: number, y: number, z: number, scale = 1, yaw = 0) {
    if (!prototypes.has(id)) return false
    if (!placements.has(id)) placements.set(id, [])
    if (onSite) {
      if (!rising.has(id)) rising.set(id, [])
      rising.get(id)!.push(placements.get(id)!.length)
    }
    placements.get(id)!.push(new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(scale, scale, scale)).setPosition(x, y, z))
    return true
  }
  function box(material: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
    if (!boxes.has(material)) boxes.set(material, [])
    boxes.get(material)!.push(new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z))
  }
  function batch(geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], matrices: THREE.Matrix4[]) {
    const instances = new THREE.InstancedMesh(geometry, material, matrices.length)
    matrices.forEach((matrix, i) => instances.setMatrixAt(i, matrix))
    group.add(instances)
    return instances
  }
  const basin = record.version === 3 ? catchment(streets,record.exit ?? 0) : undefined
  const river = basin && riverSheet(site,basin)
  if (basin && river) {
    group.add(river.mesh)
    for (let k = -9; k <= 9; k++) {
      const x = basin.bridgeX + k * basin.drift, z = 68 + k
      const [,y] = site.localSurfaceAt(x,z)
      box(stone,x,y+.31,z,12.8,.24,1.03)
      for (const side of [-1,1]) {
        box(furniture,x + side*6,y+1.43,z,.23,.18,1.12)
        if (k % 3 === 0) box(stone,x+side*6,y+.85,z,.44,1.4,.44)
      }
    }
    for (let z=76; z<=90; z++) {
      const [,y] = site.localSurfaceAt(-71,z)
      box(furniture,-71,y+.39,z,4,.25,.95)
      if (z % 3 === 1) for (const x of [-73,-69]) box(furniture,x,y+.47,z,.33,.95,.33)
    }
    for (let i=0;i<62;i++) {
      const x = -57 - i * 3.5
      const side = i%2 ? -1 : 1
      const z = basin.mid(x) + side * (basin.width(x)+5)
      if (x > -123 && x < -94 || Math.abs(x+71)<5) continue
      place(i%3 ? 'shrub' : 'broadleaf', ...site.localSurfaceAt(x,z), 1.4, i)
    }
    place('bench', ...site.localSurfaceAt(-77,90), 1, Math.PI)
  }
  for (const t of grove(address, style.pine)) {
    if (cities.some(({route}) => route.slice(1).some(([u,v],i) => {
      const [x,z] = route[i]
      const dx=u-x, dz=v-z
      const k=THREE.MathUtils.clamp(((t.x-x)*dx+(t.z-z)*dz)/(dx*dx+dz*dz),0,1)
      return Math.hypot(t.x-x-k*dx,t.z-z-k*dz)<10
    }))) continue
    if ((basin && Math.abs(t.z - basin.mid(t.x)) < basin.width(t.x) + 4 && t.x < -120) || (region === 'dry' && t.yaw > 2) || site.elevationAt(t.x, t.z) <= 0) continue
    const [x, y, z] = site.localSurfaceAt(t.x, t.z)
    if (place(t.id, x, y - .2, z, t.scale, t.yaw)) shadows.tree(x, z, t.scale * 1.25)
  }
  // Every road arm has its own bearing, kerb, paving bays, verge and zebra crossing.
  for (const [[ax, az], [bx, bz]] of streets) {
    const len = Math.hypot(bx - ax, bz - az)
    const dx = (bx - ax) / len, dz = (bz - az) / len
    const yaw = -Math.atan2(dz, dx)
    function strip(mat: THREE.Material, distance: number, offset: number, width: number, depth: number, lift: number) {
      const [x, y, z] = site.localSurfaceAt(ax + dx * distance - dz * offset, az + dz * distance + dx * offset)
      if (!boxes.has(mat)) boxes.set(mat, [])
      boxes.get(mat)!.push(new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(width, .12, depth)).setPosition(x, y + lift - .06, z))
    }
    if (record.version === 3) {
      for (const d of [0, len]) strip(pavement, d, 0, 6.98, 6.98, .181)
    }
    const start = ax === 0 && az === 0 ? 7 : 0
    const end = bx === 0 && bz === 0 ? len - 7 : len
    for (let d = start + 1.5; d < end; d += 3) {
      for (const side of [-1, 1]) {
        strip(lot, d, side * 5.05, 2.98, 3.1, .236)
        strip(stone, d, side * 3.55, 3, .23, .265)
        strip(stone, d, side * 3.16, 3, .087, .21)
      }
      if (Math.floor((d - start) / 3) % 2 === 0) strip(brass, d, 0, 2.5, .12, .212)
    }
    if (start || end !== len) {
      for (let i = -4; i <= 4; i++) strip(stone, start ? 5.1 : len - 5.1, i * .72, 2.25, .37, .214)
    }
  }
  const hall = parcels.find(parcel => parcel.civic)!
  const main = (x: number) => {
    const [a,b] = streets.find(([a,b]) => Math.abs(a[1]) < 8 && Math.abs(b[1]) < 8 &&
      Math.min(a[0],b[0]) <= x && Math.max(a[0],b[0]) >= x)!
    return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])
  }
  const spine = (z: number) => {
    const edge = streets.find(([a,b]) => Math.abs(a[0]) < 8 && Math.abs(b[0]) < 8 &&
      Math.min(a[1],b[1]) <= z && Math.max(a[1],b[1]) >= z)
    if (!edge) return 0
    const [a,b] = edge
    return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])
  }
  for (let i = -10; i <= 10; i++) {
    if (i === 0) continue
    const east = i * 9.5

    for (const side of [-1, 1]) {
      if (side < 0 && Math.abs(east - hall.anchor[0]) < 6) continue
      const tree = site.localSurfaceAt(east, main(east) + side * 8.3)
      const scale = 1 + (i * i % 7) * .09
      shadows.tree(tree[0], tree[2], scale * 1.33)
      place('shrub', tree[0] + 1, tree[1], tree[2], 1.85, i)
      place('flower-cluster', tree[0] + 1.5, tree[1], tree[2] - side, 1.3, i)
      // spec: CITY-WORLD-R142 — the street props come from the seeded draw.
      if (i % 3 === 1 && props.length) place(familySuffix(props[Math.abs(i) % props.length].id), tree[0] - 1.1, tree[1], tree[2] - side * .7, 1, i)
      if (!place('broadleaf', ...tree, scale, i)) {
        box(furniture, tree[0], tree[1] + 1.5, tree[2], .38, 3, .38)
        box(farm, tree[0], tree[1] + 3.7, tree[2], 2.4, 3, 2.4)
      }
      if (i % 3 === 0) place('bench', ...site.localSurfaceAt(east + 3, main(east) + side * 6), 1, side > 0 ? Math.PI : 0)
    }
  }
  for (let i = -9; i <= 9; i++) {
    if (Math.abs(i) < 2) continue
    const z = i * 10
    const x = spine(z)
    for (const side of [-1, 1]) {
      const tree = site.localSurfaceAt(x + side * 7.8, z)
      if (place('conifer', ...tree, 1.4, i)) shadows.tree(tree[0], tree[2], 1.6)
    }
    if (i % 2) {
      const side = i < 0 ? -1 : 1
      const spot = site.localSurfaceAt(x + side * 2.18, z, .19)
      // spec: CITY-WORLD-R142 — parked cars are seeded draws from the vehicle pool.
      place(vehicles.length ? familySuffix(vehicles[Math.abs(i) % vehicles.length].id) : 'sedan', ...spot, .93, Math.atan(spine(z + 1) - x) + (side > 0 ? Math.PI : 0))
      shadows.building(spot[0], spot[2], 1.8, 4.3, 1.2)
    }
  }
  if (record.works.includes('water')) {
    const [x, y, z] = site.localSurfaceAt(68, 65)
    place('water-works', ...site.localSurfaceAt(82, 65), .94)
    shadows.building(x, z, 8, 8, 16)
    shadows.building(82, 65, 17, 11, 6)
    for (const dx of [-3, 3]) for (const dz of [-3, 3]) box(shop, x + dx, y + 6, z + dz, .65, 13, .65)
    box(civicMaterial, x, y + 13.6, z, 9, 4.5, 9)
    box(windows, x, y + 14, z, 9.2, .65, 9.2)
    box(roof, x, y + 16, z, 9.8, .6, 9.8)
  }

  const facadeWindows: THREE.Matrix4[] = []
  const transform = new THREE.Object3D()
  for (const parcel of parcels) {
    onSite = construction && parcel === parcels.at(-1)
    const [east, south] = parcel.anchor
    const [x, ground, z] = site.localSurfaceAt(east, south)
    const height = 3.3 * parcel.floors
    const foundation = Math.min(...[-1, 1].flatMap(i => [-1, 1].map(j =>
      site.localSurfaceAt(east + i * parcel.width / 2, south + j * parcel.depth / 2)[1],
    )))
    if (parcel.use === 'farm') {
      box(farm, x, ground + .18, z, parcel.width, .36, parcel.depth)
      for (let row = -3; row <= 3; row++) box(lot, x + row * 2.8, ground + .42, z, .75, .24, parcel.depth - 1)
      place('farm-barn', x - 6, ground + .4, z, .59)
      continue
    }
    box(lot, x, foundation + 0.15, z, parcel.width + 2, 0.3, parcel.depth + 2)
    const frontYaw = south < 0 ? 0 : Math.PI
    const side = south < 0 ? 1 : -1
    const floorY = foundation + .31
    const face = z + side * parcel.depth / 2
    const use = parcel.use
    if (!parcel.civic) {
      const variant = random()
      // spec: CITY-WORLD-R142 — the ladder names roles by stable family id; a role the district
      // did not draw falls to a seeded draw from the house pool, and an empty pool refuses to
      // the procedural box below. Every footprint comes from the family's catalog bounds.
      const named = use === 'workshop' ? 'shop-mechanic' : use === 'housing' ? 'apartment-rowhouse'
        : parcel.floors === 1 ? style.home : parcel.floors >= 3 ? 'apartment-rowhouse'
        : houses.length ? familySuffix(houses[Math.min(houses.length - 1, Math.floor(variant * houses.length))].id)
        : undefined
      const family = named && prototypes.has(named) ? named : undefined
      const catalogFamily = family && districtCatalog ? findFamily(districtCatalog, family) : undefined
      if (family && catalogFamily) {
        const { width, depth } = footprintOf(catalogFamily)
        const copies = family === 'apartment-rowhouse' ? Math.max(1, Math.floor(parcel.width / (width + .15))) : 1
        const scale = Math.min(parcel.width / copies / width, parcel.depth / (family === 'restaurant-row' ? depth : width * .93), 1.55)
        for (let i = 0; i < copies; i++) {
          const dx = (i - (copies - 1) / 2) * width * scale
          place(family, x + dx, floorY, z, scale, frontYaw)
        }
        if (region === 'maritime') {
          box(copper, x, floorY + 2.85, face, parcel.width * .77, .16, 2.1)
          for (const s of [-1,1]) box(stone, x + s * parcel.width * .35, floorY + 1.42, face + side * .9, .18, 2.84, .18)
        } else if (region === 'dry') {
          for (const s of [-1,1]) box(stone, x + s * parcel.width * .34, floorY + .58, face, parcel.width * .32, 1.16, .38)
        } else if (region === 'alpine') {
          box(furniture, x + parcel.width * .29, floorY + 3, z, .75, 6.7, .75)
        }
        shadows.building(x, z, copies * width * scale, Math.min(parcel.depth, width * scale), family === 'apartment-rowhouse' ? 11 : 7)
        place('bicycle-parked', x + 2, floorY, face, 1, frontYaw + 1.57)
        if (family === 'restaurant-row' || family === 'grocery') place('market-stall', x - 3, floorY, face, .9, frontYaw)
        for (const dx of [-1, 1]) place('planter', x + dx * (parcel.width / 2 - .9), floorY, face, 1, frontYaw)
        continue
      }
    }
    shadows.building(x, z, parcel.width, parcel.depth, height)
    if (!parcel.civic) box(parcel.use === 'workshop' ? shop : walls, x, foundation + (height + ground - foundation) / 2, z,
      parcel.width, height + ground - foundation, parcel.depth)
    box(parcel.civic ? copper : roof, x, ground + height + 0.28, z, parcel.width + 0.8, 0.56, parcel.depth + 0.8)
    if (!parcel.civic) {
      const side = south < 0 ? 1 : -1
      box(furniture, x, ground + 1.4, z + side * (parcel.depth / 2 + .08), 1.8, 2.8, .2)
      box(shop, x, ground + 3, z + side * (parcel.depth / 2 + .6), 3, .18, 1.5)
      for (const dx of [-1, 1]) box(shop, x + dx * parcel.width * .23, ground + height + .7, z, parcel.width * .36, .24, parcel.depth * .62)
    }
    if (parcel.civic) {
      const entrance = civicEntrance(parcel)
      // A copper lantern and a four-sided clock rise above the public entrance.
      const clock = document.createElement('canvas')
      clock.width = clock.height = 256
      const dial = clock.getContext('2d')!
      dial.translate(128, 128)
      dial.fillStyle = '#193b40'
      dial.fillRect(-128, -128, 256, 256)
      dial.fillStyle = '#ffedbf'
      dial.beginPath()
      dial.arc(0, 0, 109, 0, Math.PI * 2)
      dial.fill()
      dial.fillStyle = '#163b45'
      for (let mark = 0; mark < 12; mark++) {
        dial.fillRect(-3, -99, 6, 14)
        dial.rotate(Math.PI / 6)
      }
      dial.rotate(-1.05)
      dial.fillRect(-6, -57, 12, 63)
      dial.rotate(2.1)
      dial.fillRect(-4, -81, 8, 90)
      const dialMap = new THREE.CanvasTexture(clock)
      dialMap.colorSpace = THREE.SRGBColorSpace
      clockFace.map = dialMap
      box(copper, x, ground + 9.48, z, 4.8, 5.4, 4.8)
      for (let tier = 0; tier < 12; tier++) box(copper, x, ground + 12.3 + tier * .24, z, 6 - tier * .45, .27, 6 - tier * .45)
      box(brass, x, ground + 15.6, z, .2, 1.85, .2)
      for (const dir of [-1, 1]) {
        box(clockFace, x, ground + 10.6, z + dir * 2.43, 2.65, 2.65, .1)
        box(clockFace, x + dir * 2.43, ground + 10.6, z, .1, 2.65, 2.65)
      }
      const front = entrance.south + entrance.facing * .22
      const pathLength = Math.abs(entrance.south - main(x)) - 3.5
      box(lot, x, ground + .06, entrance.south + entrance.facing * pathLength / 2, 3.8, .15, pathLength)
      for (const side of [-1, 1]) {
        for (const dx of [2.7, 6.1, 10]) {
          box(walls, x + side * dx, ground + 3.15, front, .44, 6.3, .65)
          box(shop, x + side * dx, ground + .38, front, .72, .75, .92)
        }
        box(furniture, x + side * 1.46, ground + 1.5, front, .3, 3, .42)
        box(shop, x + side * 7.7, ground + .36, front + 1, 6.6, .72, 1.65)
        box(farm, x + side * 7.7, ground + .98, front + 1, 6.2, .65, 1.38)
        for (let i = 0; i < 7; i++) place('flower-cluster', x + side * (4.9 + i * .91), ground + 1.14, front + 1.22, .96, i)
        place('planter', x + side * 2.25, ground + .2, front + 1.65, 1.32)
        place('streetlamp', x + side * 4, ground, front + 2.45, 1, side > 0 ? Math.PI : 0)
        for (const dx of [3.9, 8.1]) {
          for (const level of [2, 5.1]) {
            box(brass, x + dx * side, ground + level, front + .1, .064, 1.95, .06)
            box(brass, x + dx * side, ground + level + .25, front + .1, 1.72, .07, .06)
            box(stone, x + dx * side, ground + level - 1, front + .1, 1.96, .14, .44)
          }
          box(windows, x + dx * side, ground + 2, front, 1.7, 1.95, .15)
          box(windows, x + dx * side, ground + 5.1, front, 1.7, 1.9, .15)
        }
        box(lampMaterial, x + side * 2.16, ground + 2.5, front, .22, .82, .32)
      }
      box(copper, x, ground + 4.45, front + 1, 6.4, .28, 2.6)
      box(furniture, x, ground + 3.15, front, 3.3, .31, .5)
      box(shop, x, ground + 6.4, front, parcel.width + .8, .42, .95)
      box(windows, x, ground + 3.5, z - parcel.depth / 2 + .18, 9, 3, .1)
      const frontDepth = entrance.south + entrance.facing * 2.4
      box(lot, entrance.east, site.localSurfaceAt(entrance.east, frontDepth)[1] + .10,
        frontDepth, 3.2, .20, 4.7)
      box(interior, x, ground + .025, z, parcel.width, .12, parcel.depth)
      for (const wall of civicWalls(parcel)) {
        box(civicMaterial, wall.east, foundation + (height + ground - foundation) / 2, wall.south,
          wall.width, height + ground - foundation, wall.depth)
      }
      box(civicMaterial, x, ground + (2.9 + height) / 2, entrance.south, entrance.width, height - 2.9, .24)

      for (const piece of civicFurniture(parcel)) {
        box(furniture, piece.east, ground + piece.height / 2, piece.south, piece.width, piece.height, piece.depth)
      }
      const sign = new THREE.Mesh(signGeometry, signMaterial)
      sign.position.set(entrance.east, ground + 3.6, entrance.south + entrance.facing * .3)
      sign.rotation.y = entrance.facing > 0 ? 0 : Math.PI
      group.add(sign)
      continue
    }
    for (let floor = 0; floor < parcel.floors; floor++) {
      for (const side of [-1, 1]) {
        for (const offset of [-0.32, 0.32]) {
          transform.position.set(x + offset * parcel.width, ground + 1.8 + floor * 3.3, z + side * (parcel.depth / 2 + 0.035))
          transform.scale.set(2.1, 1.35, 0.1)
          transform.updateMatrix()
          facadeWindows.push(transform.matrix.clone())
        }
      }
    }
  }
  onSite = false
  const panes = new THREE.InstancedMesh(unitBox, windows, facadeWindows.length)
  facadeWindows.forEach((matrix, i) => panes.setMatrixAt(i, matrix))
  group.add(panes)

  const lampPoolBytes = new Uint8Array(32 * 32 * 4)
  for (let index = 0; index < 32 * 32; index++) {
    const x = (index % 32 + 0.5) / 16 - 1
    const y = (Math.floor(index / 32) + 0.5) / 16 - 1
    const alpha = Math.max(0, 1 - Math.hypot(x, y)) ** 2
    lampPoolBytes.set([255, 148, 55, Math.round(alpha * 150)], index * 4)
  }
  const lampPoolMap = new THREE.DataTexture(lampPoolBytes, 32, 32)
  lampPoolMap.colorSpace = THREE.SRGBColorSpace
  lampPoolMap.magFilter = THREE.LinearFilter
  lampPoolMap.needsUpdate = true
  const lampPoolMaterial = new THREE.MeshBasicMaterial({
    map: lampPoolMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  })
  const lampPoolGeometry = new THREE.PlaneGeometry(17, 17).rotateX(-Math.PI / 2)
  const lampPositions = [-84, -56, -28, 28, 56, 84].map(east => site.localSurfaceAt(east, main(east) + 4.7))
  for (const [x, y, z] of lampPositions) {
    box(pavement, x, y + 1.75, z, 0.19, 3.5, 0.19)
    box(lampMaterial, x, y + 3.52, z, 0.56, 0.24, 0.56)
    const pool = new THREE.Mesh(lampPoolGeometry, lampPoolMaterial)
    pool.position.set(x, y + 0.25, z)
    group.add(pool)
  }

  for (const [material, matrices] of boxes) batch(unitBox, material, matrices)
  const growing: { mesh: THREE.InstancedMesh; index: number; pose: THREE.Matrix4 }[] = []
  const foliage = kit.clone()
  const evergreen = kit.clone()
  evergreen.emissiveMap = foliage.emissiveMap = null
  for (const [id, matrices] of placements) {
    const material = id === 'broadleaf' || id === 'shrub' ? foliage : id === 'conifer' ? evergreen : kit
    const mesh = batch(localModel(id), material, matrices)
    for (const index of rising.get(id) ?? []) growing.push({ mesh, index, pose: matrices[index] })
  }
  const crane = new THREE.Group()
  if (growing.length) {
    const lot = parcels[parcels.length - 1]
    const [x,z] = lot.anchor
    crane.position.set(...site.localSurfaceAt(x + lot.width*.42,z))
    function beam(x: number, y: number, w: number, h: number, material = brass) {
      const part = new THREE.Mesh(unitBox, material)
      part.scale.set(w,h,.52)
      part.position.set(x,y,0)
      crane.add(part)
    }
    beam(0,9,.8,18)
    beam(-4,17,19,.68)
    beam(4,16.3,2,1,pavement)
    beam(-9,14,.1,6,furniture)
    beam(-9,11,2,1,stone)
    group.add(crane)
  }
  let started = -1
  const buildMatrix = new THREE.Matrix4()
  function build(seconds: number) {
    if (!growing.length) return
    if (started < 0) started = seconds
    const elapsed = seconds === 0 ? 9 : seconds - started
    const stage = buildingStage(elapsed)
    const height = stage === 'foundation' ? .025 : stage === 'frame' ? .025 + .975 * (elapsed - 2) / 7 : 1
    for (const part of growing) {
      buildMatrix.copy(part.pose)
      buildMatrix.elements[5] *= height
      part.mesh.setMatrixAt(part.index,buildMatrix)
      part.mesh.instanceMatrix.needsUpdate = true
    }
    crane.visible = stage !== 'occupied'
    crane.rotation.y = Math.sin(elapsed) * .44
    if (!crane.visible) growing.length = 0
  }

  // Sample both carriageways once, in metres. Each shuttle stops at the ends.
  const roadY = [-1,1].map(side => Array.from({length: 201}, (_,i) =>
    site.localSurfaceAt(i-100,main(i-100) + side*1.7,.2)[1]))
  // spec: CITY-WORLD-R142 — the shuttles run the seeded vehicle draws.
  const cars = vehicles.slice(0, 3).flatMap(family => {
    const model = prototypes.get(familySuffix(family.id))
    if (!model) return []
    const mesh = new THREE.InstancedMesh(model,kit,2)
    mesh.frustumCulled = false
    group.add(mesh)
    return [mesh]
  })
  const carMatrix = new THREE.Matrix4()
  function traffic(seconds: number) {
    for (let i=0; i<cars.length; i++) {
      const mesh = cars[i]
      for (let j=0; j<2; j++) {
        const time = (seconds + i * 8 + j * 24) % 48
        const state = journey(time,22,2)
        const sign = time < 24 ? 1 : -1
        const lap = time % 24
        const stop = state === 'home' || state === 'visiting'
        const turn = stop ? (lap - 22) * Math.PI / 2 : 0
        const x = sign * (Math.min(lap,22) * 8.8 - 96.8 + Math.sin(turn)*1.7)
        const level = roadY[sign > 0 ? 1 : 0]
        const k = Math.floor(x + 100)
        const y = THREE.MathUtils.lerp(level[k],level[k+1],x+100-k)
        carMatrix.makeRotationY(sign * Math.PI / 2 - Math.atan(main(x+1)-main(x)) + turn)
        carMatrix.setPosition(x,y,main(x)+sign*1.7*Math.cos(turn))
        mesh.setMatrixAt(j,carMatrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  const destinations = parcels.filter(p => !p.use && Math.abs(p.anchor[1]) < 40)
  const paths = destinations.map(p => {
    const [east,south] = p.anchor
    const side = Math.sign(south)
    const begin = Math.sign(east)*9
    const curb = main(east)+side*5.3
    const door = south-side*(p.depth/2+1)
    const run = Math.abs(east-begin)
    const length = run+Math.abs(door-curb)
    const steps = Math.ceil(length*2)
    const points = Array.from({length:steps+1},(_,i) => {
      const d = length*i/steps
      const x = begin + Math.sign(east)*Math.min(run,d)
      const z = d <= run ? main(x)+side*5.3 : curb+side*(d-run)
      return site.localSurfaceAt(x,z,.24)
    })
    return {points, steps, length, run, side, dir: Math.sign(east)}
  })
  const count = Math.min(16, record.economy.population)
  const clothing = new THREE.MeshStandardMaterial()
  const people = new THREE.InstancedMesh(unitBox, clothing, count * 6)
  const palette = [0x24536a, 0xe8ac45, 0x338374, 0xab493b]
  for (let i = 0; i < count; i++) {
    for (let piece = 0; piece < 6; piece++) people.setColorAt(i * 6 + piece, new THREE.Color(
      piece === 0 ? (i % 2 ? 0x975539 : 0xe4ab76) : piece < 3 ? 0x233746 : palette[i % 4]))
  }
  people.frustumCulled = false
  group.add(people)
  function commute(seconds: number) {
    for (let i = 0; i < count; i++) {
      const path = paths[i % paths.length]
      const run = path.length / (1.2 + i%4*.12)
      const t = (seconds+i*17.35) % (2*run+8)
      const state = journey(t,run,4)
      const u = Math.min(1, (t % (run+4))/run)
      const progress = t < run+4 ? u : 1-u
      const k0 = Math.min(path.steps-1,Math.floor(progress*path.steps))
      const a = path.points[k0], b = path.points[k0+1]
      const blend = progress*path.steps-k0
      const x = THREE.MathUtils.lerp(a[0],b[0],blend)
      const y = THREE.MathUtils.lerp(a[1],b[1],blend)
      const z = THREE.MathUtils.lerp(a[2],b[2],blend)
      const stride = state === 'visiting' || state === 'home' ? 0 : Math.sin(t*5)*.48
      const heading = (progress*path.length < path.run ? (path.dir < 0 ? Math.PI : 0) : -path.side*Math.PI/2) + (t > run+4 ? Math.PI : 0)
      for (let k = 0; k < 6; k++) {
        const leg = k === 1 || k === 2
        const arm = k === 3 || k === 4
        const side = k % 2 ? 1 : -1
        const angle = leg ? side * stride : arm ? -side * stride : 0
        transform.rotation.set(0,heading,angle)
        transform.position.set(x + Math.cos(heading)*Math.sin(angle)*.35 + Math.sin(heading)*(leg ? .12 : arm ? .28 : 0)*side, y + (leg ? .41 : arm ? 1.1 : k ? 1.14 : 1.63),
          z - Math.sin(heading)*Math.sin(angle)*.35 + Math.cos(heading)*(leg ? .12 : arm ? .28 : 0)*side)
        if (leg || arm) transform.scale.set(.16, leg ? .83 : .66, .16)
        else if (k) transform.scale.set(.32, .68, .43)
        else transform.scale.set(.29, .32, .29)
        transform.updateMatrix()
        people.setMatrixAt(i * 6 + k, transform.matrix)
      }
    }
    people.instanceMatrix.needsUpdate = true
  }

  const drops = new THREE.MeshBasicMaterial({ transparent: true, opacity: .68, depthWrite: false })
  const particles = new THREE.InstancedMesh(unitBox, drops, particleLimit)
  particles.visible = false
  particles.frustumCulled = false
  group.add(particles)
  const weatherRng = sceneryStream(address + '/sky')
  const seeds = Float32Array.from({length: particleLimit * 3}, () => weatherRng())
  const drop = new THREE.Matrix4()
  const weatherEye = new THREE.Vector3()
  const inverse = group.quaternion.clone().invert()
  function atmosphere(f: Forecast, seconds: number, visible: boolean, walking: boolean, eye: THREE.Vector3) {
    const winter = f.snow > 0
    foliage.color.setHex(winter ? 0xd9ecff : f.season === 'autumn' ? 0xff8b26 : f.season === 'spring' ? 0xe5ff91 : 0xffffff)
    foliage.emissive.setHex(winter ? 0x99b2c9 : f.season === 'autumn' ? 0xc9560b : 0)
    evergreen.emissive.setHex(winter ? 0x8095ac : 0)
    foliage.emissiveIntensity = evergreen.emissiveIntensity = .58 * shadows.mesh.material.opacity
    pavement.roughness = f.weather === 'rain' ? .24 : .95
    pavement.color.setHex(f.weather === 'rain' ? 0x263242 : winter ? 0x627180 : 0x384756)
    lot.color.setHex(winter ? 0xd7dfe6 : style.paving)
    particles.visible = visible && (f.weather === 'rain' || f.weather === 'snow')
    if (!particles.visible) return
    weatherEye.copy(eye).sub(origin).applyQuaternion(inverse)
    const rain = f.weather === 'rain'
    const extent = walking ? 73 : 355, top = walking ? 23 : 137
    const speed = rain ? 19 : 3.3
    const size = (walking ? .045 : .32) * (rain ? .34 : 1)
    drops.color.setHex(rain ? 0xb1daf6 : 0xffffff)
    drop.makeRotationZ(rain ? -.19 : .12)
    drop.elements[0] *= size
    drop.elements[1] *= size
    drop.elements[4] *= rain ? size*13 : size
    drop.elements[5] *= rain ? size*13 : size
    drop.elements[10] = size
    for (let i=0;i<particleLimit;i++) {
      const x = (seeds[3*i]*extent + seconds*speed*.16) % extent - extent/2
      const y = top - (seeds[3*i+1]*top + seconds*speed) % top
      const z = (seeds[3*i+2]-.5)*extent
      const px = x + (walking ? weatherEye.x : 0), pz = z + (walking ? weatherEye.z : 0)
      const gap = (px-weatherEye.x)**2 + (y-weatherEye.y)**2 + (pz-weatherEye.z)**2
      drop.setPosition(px, gap < (walking ? 3 : 1800) ? -200 : y, pz)
      particles.setMatrixAt(i,drop)
    }
    particles.instanceMatrix.needsUpdate = true
  }

  function update(target: THREE.Vector3, scale: number, eye: THREE.Vector3, light: THREE.Vector3, seconds: number) {
    group.position.copy(origin).sub(target).multiplyScalar(scale)
    group.scale.setScalar(scale)
    group.visible = origin.distanceToSquared(eye) < 11500 ** 2
    if (network) network.group.visible = group.visible
    people.visible = origin.distanceToSquared(eye) < 650 ** 2
    if (people.visible) { commute(seconds); traffic(seconds); build(seconds) }
    const night = 1 - THREE.MathUtils.smoothstep(up.dot(light), -0.18, 0.04)
    shadows.mesh.material.opacity = 1 - night * .88
    kit.emissiveIntensity = night * 1.65
    windows.emissiveIntensity = night * 1.8
    lampMaterial.emissiveIntensity = night * 3.3
    lampPoolMaterial.opacity = night
  }

  function dispose() {
    for (const child of group.children) if (child instanceof THREE.InstancedMesh) child.dispose()
    for (const model of variants) model.dispose()
    shipment.dispose()
    network?.dispose()
    river?.dispose()
    shadows.dispose()
    clockFace.map?.dispose()
    glass.dispose()
    for (const material of [kit, clockFace, stone, copper, brass]) material.dispose()
    foliage.dispose()
    evergreen.dispose()
    drops.dispose()
    clothing.dispose()
    group.clear()
    for (const asset of [roadGeometry, unitBox, pavement, lot, roof, farm, shop, walls, civicMaterial, interior, furniture, windows, lampMaterial, lampPoolMap, lampPoolMaterial, lampPoolGeometry, signMap, signMaterial, signGeometry]) asset.dispose()
  }

  const footprintM = Math.max(...streets.flat().map(([x, z]) => Math.hypot(x, z) + 4),
    ...parcels.map(({ anchor, width, depth }) => Math.hypot(...anchor) + Math.hypot(width, depth) / 2))
  return { shipment, cities, site, group, origin, region, atmosphere, footprintM, update, dispose }
}
