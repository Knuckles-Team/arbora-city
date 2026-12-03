import * as THREE from 'three'
import { terrainHeight } from './starter-world.js'

const segments = 12
const stride = segments + 1
const detailLimit = 16
const tileLimit = 102
const cacheLimit = 192
const targetPixelsPerSegment = 24

const faces = [
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
].map(face => face.map(axis => new THREE.Vector3(...axis)))

interface Tile {
  id: string
  face: number
  level: number
  u: number
  v: number
  span: number
  centre: THREE.Vector3
  radius: number
}

function direction(face: number, u: number, v: number, out: THREE.Vector3) {
  const [normal, horizontal, vertical] = faces[face]
  return out.copy(normal).addScaledVector(horizontal, u).addScaledVector(vertical, v).normalize()
}

export function createSphericalTerrain(radiusM: number, phase: number) {
  const group = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })
  const updatePoint = new THREE.Vector3()
  const cache = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>()
  const sea = new THREE.Color(0x163f66)
  const shallows = new THREE.Color(0x357d80)
  const grass = new THREE.Color(0x537b4f)
  const rock = new THREE.Color(0x897866)

  function height(normal: THREE.Vector3) {
    return terrainHeight([normal.x, normal.y, normal.z], phase)
  }

  function describe(face: number, level: number, u: number, v: number): Tile {
    const span = 2 / 2 ** level
    const centre = direction(face, u + span / 2, v + span / 2, new THREE.Vector3())
    centre.multiplyScalar(radiusM + Math.max(0, height(centre)))
    return { id: `${face}/${level}/${u}/${v}`, face, level, u, v, span, centre, radius: radiusM * span * 0.75 }
  }

  const roots = faces.map((_, face) => describe(face, 0, -1, -1))

  function meshFor(tile: Tile) {
    const cached = cache.get(tile.id)
    if (cached) {
      cache.delete(tile.id)
      cache.set(tile.id, cached)
      return cached
    }

    const positions: number[] = []
    const normals: number[] = []
    const colors: number[] = []
    const indices: number[] = []
    const color = new THREE.Color()

    for (let y = 0; y <= segments; y++) {
      for (let x = 0; x <= segments; x++) {
        direction(tile.face, tile.u + x * tile.span / segments, tile.v + y * tile.span / segments, updatePoint)
        const elevation = height(updatePoint)
        normals.push(updatePoint.x, updatePoint.y, updatePoint.z)
        if (elevation < 0) color.copy(shallows).lerp(sea, Math.min(1, -elevation / 450))
        else color.copy(grass).lerp(rock, Math.min(1, elevation / 1000))
        colors.push(color.r, color.g, color.b)
        updatePoint.multiplyScalar(radiusM + Math.max(0, elevation)).sub(tile.centre)
        positions.push(updatePoint.x, updatePoint.y, updatePoint.z)

        if (x < segments && y < segments) {
          const i = y * stride + x
          indices.push(i, i + 1, i + stride, i + 1, i + stride + 1, i + stride)
        }
      }
    }

    // Cover the gap where a finely sampled edge meets a coarser straight chord.
    const edges = [
      Array.from({ length: stride }, (_, i) => i),
      Array.from({ length: stride }, (_, i) => i * stride + segments),
      Array.from({ length: stride }, (_, i) => segments * stride + segments - i),
      Array.from({ length: stride }, (_, i) => (segments - i) * stride),
    ]
    const skirt = Math.max(0.25, tile.radius / segments)
    for (const edge of edges) {
      const start = positions.length / 3
      edge.forEach((vertex, index) => {
        const i = vertex * 3
        for (let axis = i; axis < i + 3; axis++) {
          positions.push(positions[axis] - normals[axis] * skirt)
          normals.push(normals[axis])
          colors.push(colors[axis])
        }
        if (index > 0) indices.push(edge[index - 1], start + index - 1, vertex, vertex, start + index - 1, start + index)
      })
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geometry.setIndex(indices)
    const mesh = new THREE.Mesh(geometry, material)
    mesh.userData.id = tile.id
    mesh.visible = false
    cache.set(tile.id, mesh)
    group.add(mesh)
    return mesh
  }

  roots.forEach(meshFor)

  function update(eye: THREE.Vector3, origin: THREE.Vector3, scale: number, projectionPixels: number) {
    const cameraRadius = eye.length()
    function priority(tile: Tile) {
      const distance = eye.distanceTo(tile.centre)
      // The tile's bound must reach the visible side of the planetary horizon.
      if (eye.dot(tile.centre) + cameraRadius * tile.radius < radiusM ** 2) return -1
      return tile.radius * projectionPixels / (segments * Math.max(1, distance - tile.radius * 0.5))
    }
    const leaves = roots.map(tile => ({ tile, priority: priority(tile) }))
    let availableBuilds = 12
    let pending = false
    while (leaves.length + 3 <= tileLimit) {
      leaves.sort((a, b) => b.priority - a.priority)
      const entry = leaves.find(item => item.priority > targetPixelsPerSegment && item.tile.level < detailLimit)
      if (!entry) break
      const { tile } = entry
      const half = tile.span / 2
      const children = [
        describe(tile.face, tile.level + 1, tile.u, tile.v),
        describe(tile.face, tile.level + 1, tile.u + half, tile.v),
        describe(tile.face, tile.level + 1, tile.u, tile.v + half),
        describe(tile.face, tile.level + 1, tile.u + half, tile.v + half),
      ]
      const builds = children.filter(child => !cache.has(child.id)).length
      if (builds > availableBuilds) {
        pending = true
        break
      }
      availableBuilds -= builds
      children.forEach(meshFor)
      leaves.splice(leaves.indexOf(entry), 1, ...children.map(child => ({ tile: child, priority: priority(child) })))
    }
    for (const mesh of cache.values()) mesh.visible = false
    for (const { tile, priority: score } of leaves) {
      if (score < 0) continue
      const mesh = meshFor(tile)
      mesh.visible = true
      mesh.position.copy(tile.centre).sub(origin).multiplyScalar(scale)
      mesh.scale.setScalar(scale)
    }
    for (const [id, mesh] of cache) {
      if (cache.size <= cacheLimit) break
      if (mesh.visible || roots.some(root => root.id === id)) continue
      group.remove(mesh)
      mesh.geometry.dispose()
      cache.delete(id)
    }
    return pending
  }

  return { group, update, height }
}
