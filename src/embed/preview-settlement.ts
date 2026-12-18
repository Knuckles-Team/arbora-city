// spec: CITY-WORLD-R122
import { loadFamily } from '../engine/kit/load.js'
import * as THREE from 'three'
import { getSettlementLayout, makeSettlementSite, type Settlement } from '../engine/planet/settlement.js'
import { civicEntrance, civicFurniture, civicWalls } from '../engine/planet/settlement-walk.js'
import type { generateStarterSystem } from '../engine/planet/starter-world.js'

// Vite includes only the selected, locally built families. Shared buffers live for the preview session.
const urls = import.meta.glob<string>([
  '/build/kit/landscape/landscape.broadleaf.glb', '/build/kit/prop/prop.bench.glb',
  '/build/kit/building/building.farm-barn.glb', '/build/kit/building/building.house-detached.glb',
], { eager: true, query: '?url', import: 'default' })
const prototypes = new Map<string, THREE.Object3D>()
export async function prepareDistrict() {
  await Promise.all(Object.entries(urls).map(async ([path, url]) => {
    const response = await fetch(url)
    if (!response.ok) throw new Error('District asset unavailable: ' + path)
    const asset = await loadFamily(await response.arrayBuffer())
    asset.scene.updateMatrixWorld(true)
    prototypes.set(path.split('/').at(-1)!.split('.')[1], asset.scene.children[0])
  }))
  return prototypes.size
}

export function createSettlementLayer(world: ReturnType<typeof generateStarterSystem>, record: Settlement) {
  const site = makeSettlementSite(world, record.direction)
  const { streets, parcels } = getSettlementLayout(record)
  const group = new THREE.Group()
  const origin = new THREE.Vector3(...site.bodyPoint)
  const up = origin.clone().normalize()
  const axis = (vector: [number, number, number]) =>
    new THREE.Vector3(...site.frame.toBody(vector)).sub(origin).normalize()
  group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(axis([1, 0, 0]), up, axis([0, 0, 1])))

  const pavement = new THREE.MeshStandardMaterial({ color: 0x4a4f54, side: THREE.DoubleSide, roughness: 0.95 })
  const lot = new THREE.MeshStandardMaterial({ color: 0x8a8667, side: THREE.DoubleSide })
  const roof = new THREE.MeshStandardMaterial({ color: 0x703c2e })
  const farm = new THREE.MeshStandardMaterial({ color: 0x6d8046 })
  const shop = new THREE.MeshStandardMaterial({ color: 0x687987 })
  const walls = new THREE.MeshStandardMaterial({ color: 0xe3cba5, roughness: 0.82 })
  const civicMaterial = new THREE.MeshStandardMaterial({ color: 0xd9d7c8, roughness: 0.78 })
  const interior = new THREE.MeshStandardMaterial({ color: 0xb68255, roughness: 0.93 })
  const furniture = new THREE.MeshStandardMaterial({ color: 0x6c4435, roughness: 0.78 })
  const windows = new THREE.MeshStandardMaterial({ color: 0x344150, emissive: 0xffa33a, roughness: 0.48 })
  const lampMaterial = new THREE.MeshStandardMaterial({ color: 0xdaab53, emissive: 0xff8b28 })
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
  function place(id: string, x: number, y: number, z: number, scale = 1, yaw = 0) {
    if (!prototypes.has(id)) return false
    if (!placements.has(id)) placements.set(id, [])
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
  }
  const hall = parcels.find(parcel => parcel.civic)!
  const slope = streets[1][1][1] / streets[1][1][0]
  for (let i = -10; i <= 10; i++) {
    if (i === 0) continue
    const east = i * 9.5
    const [x, y, z] = site.localSurfaceAt(east, east * slope)
    box(civicMaterial, x, y + .2, z, 3.7, .025, .14)
    for (const side of [-1, 1]) {
      if (side < 0 && Math.abs(east - hall.anchor[0]) < 6) continue
      const tree = site.localSurfaceAt(east, east * slope + side * 8.3)
      const scale = 1 + (i * i % 7) * .09
      if (!place('broadleaf', ...tree, scale, i)) {
        box(furniture, tree[0], tree[1] + 1.5, tree[2], .38, 3, .38)
        box(farm, tree[0], tree[1] + 3.7, tree[2], 2.4, 3, 2.4)
      }
      if (i % 3 === 0) place('bench', ...site.localSurfaceAt(east + 3, east * slope + side * 6), 1, side > 0 ? Math.PI : 0)
    }
  }
  if (record.works.includes('water')) {
    const [x, y, z] = site.localSurfaceAt(68, 65)
    for (const dx of [-3, 3]) for (const dz of [-3, 3]) box(shop, x + dx, y + 6, z + dz, .65, 13, .65)
    box(civicMaterial, x, y + 13.6, z, 9, 4.5, 9)
    box(windows, x, y + 14, z, 9.2, .65, 9.2)
    box(roof, x, y + 16, z, 9.8, .6, 9.8)
  }

  const facadeWindows: THREE.Matrix4[] = []
  const transform = new THREE.Object3D()
  for (const parcel of parcels) {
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
    if (!parcel.civic && parcel.floors === 1 && !parcel.use &&
        place('house-detached', x, ground + .25, z, Math.min(parcel.width / 6.4, parcel.depth / 6.2), south < 0 ? 0 : Math.PI)) continue
    if (!parcel.civic) box(parcel.use === 'workshop' ? shop : walls, x, foundation + (height + ground - foundation) / 2, z,
      parcel.width, height + ground - foundation, parcel.depth)
    box(roof, x, ground + height + 0.28, z, parcel.width + 0.8, 0.56, parcel.depth + 0.8)
    if (!parcel.civic) {
      const side = south < 0 ? 1 : -1
      box(furniture, x, ground + 1.4, z + side * (parcel.depth / 2 + .08), 1.8, 2.8, .2)
      box(shop, x, ground + 3, z + side * (parcel.depth / 2 + .6), 3, .18, 1.5)
      for (const dx of [-1, 1]) box(shop, x + dx * parcel.width * .23, ground + height + .7, z, parcel.width * .36, .24, parcel.depth * .62)
    }
    if (parcel.civic) {
      const entrance = civicEntrance(parcel)
      const front = entrance.south + entrance.facing * .22
      const pathLength = Math.abs(entrance.south - x * slope) - 3.5
      box(lot, x, ground + .06, entrance.south + entrance.facing * pathLength / 2, 3.8, .15, pathLength)
      for (const side of [-1, 1]) {
        for (const dx of [2.7, 6.1, 10]) {
          box(walls, x + side * dx, ground + 3.15, front, .44, 6.3, .65)
          box(shop, x + side * dx, ground + .38, front, .72, .75, .92)
        }
        box(furniture, x + side * 1.46, ground + 1.5, front, .3, 3, .42)
        box(shop, x + side * 7.7, ground + .36, front + 1, 6.6, .72, 1.65)
        box(farm, x + side * 7.7, ground + .98, front + 1, 6.2, .65, 1.38)
        for (const dx of [3.9, 8.1]) {
          box(windows, x + dx * side, ground + 2, front, 1.7, 1.95, .15)
          box(windows, x + dx * side, ground + 5.1, front, 1.7, 1.9, .15)
        }
        box(lampMaterial, x + side * 2.16, ground + 2.5, front, .22, .82, .32)
      }
      box(shop, x, ground + 4.45, front + 1, 6.4, .28, 2.6)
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
      box(civicMaterial, x, ground + height + 1.65, z, 5.5, 2.2, 5)
      box(roof, x, ground + height + 3, z, 6, 0.5, 5.5)
      for (const piece of civicFurniture(parcel)) {
        box(furniture, piece.east, ground + piece.height / 2, piece.south, piece.width, piece.height, piece.depth)
      }
      const sign = new THREE.Mesh(signGeometry, signMaterial)
      sign.position.set(entrance.east, ground + 3.6, entrance.south + entrance.facing * .14)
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
  const lampPositions = [-84, -56, -28, 28, 56, 84].map(east => site.localSurfaceAt(east, east * slope + 4.7))
  for (const [x, y, z] of lampPositions) {
    box(pavement, x, y + 1.75, z, 0.19, 3.5, 0.19)
    box(lampMaterial, x, y + 3.52, z, 0.56, 0.24, 0.56)
    const pool = new THREE.Mesh(lampPoolGeometry, lampPoolMaterial)
    pool.position.set(x, y + 0.25, z)
    group.add(pool)
  }

  for (const [material, matrices] of boxes) batch(unitBox, material, matrices)
  for (const [id, matrices] of placements) {
    prototypes.get(id)!.traverse(object => {
      if (object instanceof THREE.Mesh) batch(object.geometry, object.material,
        matrices.map(matrix => matrix.clone().multiply(object.matrixWorld)))
    })
  }

  // Street traffic is a visual sample of the workforce. Interpolate a pre-sampled route in local metres.
  const route = Array.from({ length: 201 }, (_, i) => site.localSurfaceAt(i - 100, (i - 100) * slope)[1])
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
      const t = (seconds * (1.2 + i % 4 * .1) + i * 83) % 400
      const x = 100 - Math.abs(t - 200)
      const z = slope * x + (t < 200 ? 5.3 : -5.3)
      const j = Math.min(199, Math.floor(x + 100))
      const y = THREE.MathUtils.lerp(route[j], route[j + 1], x + 100 - j)
      const stride = Math.sin(t * 4) * .48
      for (let k = 0; k < 6; k++) {
        const leg = k === 1 || k === 2
        const arm = k === 3 || k === 4
        const side = k % 2 ? 1 : -1
        const angle = leg ? side * stride : arm ? -side * stride : 0
        transform.rotation.z = angle
        transform.position.set(x + Math.sin(angle) * .35, y + (leg ? .41 : arm ? 1.1 : k ? 1.14 : 1.63),
          z + (leg ? .12 : arm ? .28 : 0) * side)
        if (leg || arm) transform.scale.set(.16, leg ? .83 : .66, .16)
        else if (k) transform.scale.set(.32, .68, .43)
        else transform.scale.set(.29, .32, .29)
        transform.updateMatrix()
        people.setMatrixAt(i * 6 + k, transform.matrix)
      }
    }
    people.instanceMatrix.needsUpdate = true
  }

  function update(target: THREE.Vector3, scale: number, eye: THREE.Vector3, light: THREE.Vector3, seconds: number) {
    group.position.copy(origin).sub(target).multiplyScalar(scale)
    group.scale.setScalar(scale)
    group.visible = origin.distanceToSquared(eye) < 11500 ** 2
    people.visible = origin.distanceToSquared(eye) < 650 ** 2
    if (people.visible) commute(seconds)
    const night = 1 - THREE.MathUtils.smoothstep(up.dot(light), -0.18, 0.04)
    windows.emissiveIntensity = night * 1.8
    lampMaterial.emissiveIntensity = night * 3.3
    lampPoolMaterial.opacity = night
  }

  function dispose() {
    for (const child of group.children) if (child instanceof THREE.InstancedMesh) child.dispose()
    clothing.dispose()
    group.clear()
    for (const asset of [roadGeometry, unitBox, pavement, lot, roof, farm, shop, walls, civicMaterial, interior, furniture, windows, lampMaterial, lampPoolMap, lampPoolMaterial, lampPoolGeometry, signMap, signMaterial, signGeometry]) asset.dispose()
  }

  const footprintM = Math.max(...streets.flat().map(([x, z]) => Math.hypot(x, z) + 4),
    ...parcels.map(({ anchor, width, depth }) => Math.hypot(...anchor) + Math.hypot(width, depth) / 2))
  return { group, origin, footprintM, update, dispose }
}
