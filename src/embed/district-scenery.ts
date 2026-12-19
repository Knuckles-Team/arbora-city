// spec: CITY-RENDER-R015
// spec: CITY-RENDER-R013
import * as THREE from 'three'
import { mulberry32 } from '../engine/core/prng.js'
import type { makeSettlementSite } from '../engine/planet/settlement.js'

export type View = 'controls' | 'photograph'
export function viewTransition(view: View, event: 'toggle' | 'escape'): View {
  if (view === 'photograph') return 'controls'
  if (event === 'toggle') return 'photograph'
  throw new Error('INVALID_VIEW_EVENT')
}

export function sceneryStream(address: string) {
  let hash = 2166136261
  for (const char of address) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return mulberry32(hash)
}

export function grove(address: string, pine = .58) {
  const rng = sceneryStream(address)
  const trees = []
  for (let k = 0; k < 40; k++) {
    const angle = (k + rng()) * Math.PI / 20
    const r = 142 + rng() * 96
    const conifers = rng() < pine
    for (let j = 0; j < 20 && trees.length < 620; j++) {
      const x = Math.cos(angle) * r + (rng() - .5) * 68
      const z = Math.sin(angle) * r + (rng() - .5) * 68
      if (Math.max(Math.abs(x), Math.abs(z)) < 126) continue
      trees.push({ x, z, yaw: rng() * 6.28, scale: 1.35 + rng() * 2.1,
        id: (rng() < .83) === conifers ? 'conifer' : 'broadleaf' })
    }
  }
  return trees
}

// Flatten each static LOD0 kit hierarchy once. A whole family then shares one vertex-colour draw.
export function bakePrototype(root: THREE.Object3D) {
  const finishes: number[] = []
  const glassUV: number[] = []
  const points: number[] = [], normals: number[] = [], colours: number[] = []
  const v = new THREE.Vector3()
  const tint = new THREE.Color()
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    const geometry = object.geometry as THREE.BufferGeometry
    const normal = new THREE.Matrix3().getNormalMatrix(object.matrixWorld)
    const attrs = geometry.attributes
    const length = geometry.index?.count ?? attrs.position.count
    for (let i = 0; i < length; i++) {
      const n = geometry.index?.getX(i) ?? i
      const group = geometry.groups.find(g => i >= g.start && i < g.start + g.count)
      const mat = Array.isArray(object.material) ? object.material[group?.materialIndex ?? 0] : object.material
      v.fromBufferAttribute(attrs.position, n).applyMatrix4(object.matrixWorld)
      points.push(v.x, v.y, v.z)
      v.fromBufferAttribute(attrs.normal, n).applyNormalMatrix(normal)
      normals.push(v.x, v.y, v.z)
      // The two texels select unlit surfaces and glazing without splitting the batch.
      glassUV.push(mat.name.startsWith('glass_') ? .75 : .25, .5)
      finishes.push(['terracotta', 'charcoal'].includes(mat.name) ? 1 : mat.name === 'plaster_warm' ? 2 : 0)
      tint.copy(mat.color)
      if (attrs.color) tint.multiply(new THREE.Color().fromBufferAttribute(attrs.color, n))
      colours.push(tint.r, tint.g, tint.b)
    }
  })
  const model = new THREE.BufferGeometry()
  model.setAttribute('uv', new THREE.Float32BufferAttribute(glassUV, 2))
  model.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  model.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  model.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
  model.userData.finishes = new Uint8Array(finishes)
  return model
}

// Project the fixed afternoon light onto a single terrain-conforming sheet. No shadow pass per frame.
export function districtShadows(site: ReturnType<typeof makeSettlementSite>) {
  const size = 544, pixels = 2048, steps = 136
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = pixels
  const ctx = canvas.getContext('2d')!
  ctx.translate(pixels / 2, pixels / 2)
  ctx.scale(pixels / size, pixels / size)
  ctx.fillStyle = '#162546'
  function tree(x: number, z: number, r: number) {
    ctx.globalAlpha = .33
    ctx.beginPath()
    ctx.ellipse(x + r, z - r, 1.85 * r, r, -.75, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = .24
    ctx.beginPath()
    ctx.ellipse(x, z, r * .85, r * .85, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  function building(x: number, z: number, w: number, d: number, h: number) {
    const u = w / 2, v = d / 2, a = h * .7, b = h * .65
    ctx.globalAlpha = .45
    ctx.beginPath()
    ctx.moveTo(x - u, z - v)
    ctx.lineTo(x - u + a, z - v - b)
    ctx.lineTo(x + u + a, z - v - b)
    ctx.lineTo(x + u + a, z + v - b)
    ctx.lineTo(x + u, z + v)
    ctx.lineTo(x - u, z + v)
    ctx.fill()
  }
  const geometry = new THREE.PlaneGeometry(size, size, steps, steps).rotateX(-Math.PI / 2)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, site.localSurfaceAt(p.getX(i), p.getZ(i), .31)[1])
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.renderOrder = 1
  return { mesh, tree, building, dispose() { geometry.dispose(); material.dispose(); map.dispose() } }
}
