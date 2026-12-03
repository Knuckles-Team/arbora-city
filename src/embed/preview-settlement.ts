import * as THREE from 'three'
import { getSettlementLayout, makeSettlementSite, type Settlement } from '../engine/planet/settlement.js'
import { civicEntrance, civicFurniture, civicWalls } from '../engine/planet/settlement-walk.js'
import type { generateStarterSystem } from '../engine/planet/starter-world.js'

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

  function box(material: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
    const mesh = new THREE.Mesh(unitBox, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    group.add(mesh)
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
      continue
    }
    box(lot, x, foundation + 0.15, z, parcel.width + 2, 0.3, parcel.depth + 2)
    if (!parcel.civic) box(parcel.use === 'workshop' ? shop : walls, x, foundation + (height + ground - foundation) / 2, z,
      parcel.width, height + ground - foundation, parcel.depth)
    box(roof, x, ground + height + 0.28, z, parcel.width + 0.8, 0.56, parcel.depth + 0.8)
    if (parcel.civic) {
      const entrance = civicEntrance(parcel)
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
  const lampPositions = [-84, -56, -28, 28, 56, 84].map(east => site.localSurfaceAt(east, 4.7))
  for (const [x, y, z] of lampPositions) {
    box(pavement, x, y + 1.75, z, 0.19, 3.5, 0.19)
    box(lampMaterial, x, y + 3.52, z, 0.56, 0.24, 0.56)
    const pool = new THREE.Mesh(lampPoolGeometry, lampPoolMaterial)
    pool.position.set(x, y + 0.25, z)
    group.add(pool)
  }

  function update(target: THREE.Vector3, scale: number, eye: THREE.Vector3, light: THREE.Vector3) {
    group.position.copy(origin).sub(target).multiplyScalar(scale)
    group.scale.setScalar(scale)
    group.visible = origin.distanceToSquared(eye) < 11500 ** 2
    const night = 1 - THREE.MathUtils.smoothstep(up.dot(light), -0.18, 0.04)
    windows.emissiveIntensity = night * 1.8
    lampMaterial.emissiveIntensity = night * 3.3
    lampPoolMaterial.opacity = night
  }

  function dispose() {
    group.clear()
    for (const asset of [roadGeometry, unitBox, pavement, lot, roof, farm, shop, walls, civicMaterial, interior, furniture, windows, lampMaterial, lampPoolMap, lampPoolMaterial, lampPoolGeometry, signMap, signMaterial, signGeometry]) asset.dispose()
  }

  const footprintM = Math.max(...streets.flat().map(([x, z]) => Math.hypot(x, z) + 4),
    ...parcels.map(({ anchor, width, depth }) => Math.hypot(...anchor) + Math.hypot(width, depth) / 2))
  return { group, origin, footprintM, update, dispose }
}
