import * as THREE from 'three'
import { terrainHeight, terrainHeightGlsl } from './starter-world.js'
import { surfaceNoiseGlsl } from './surface-noise.js'
import { surfaceWaterGlsl } from './surface-water.js'

const segments = 12
const stride = segments + 1
const detailLimit = 16
const tileLimit = 102
const cacheLimit = 192
const targetPixelsPerSegment = 16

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

export function createSphericalTerrain(
  radiusM: number,
  phase: number,
  elevationAt = (direction: readonly [number, number, number]) => terrainHeight(direction, phase),
  nativeTerrain = false,
) {
  const group = new THREE.Group()
  const lightDirection = new THREE.Vector3(0, 1, 0)
  const settlementDirection = new THREE.Vector3(0, 1, 0)
  const settlementLight = { value: 0 }
  const lightTransition = { value: 0 }
  const orbitClouds = { value: 0 }
  const material = new THREE.MeshStandardMaterial({ roughness: 0.85 })
  const waterTime = { value: 0 }
  const waterDetail = { value: 0 }
  material.customProgramCacheKey = () => nativeTerrain ? 'planet-rust-v1' : 'planet-starter-v1'
  material.onBeforeCompile = shader => {
    shader.uniforms.terrainPhase = { value: phase }
    shader.uniforms.terrainLightDirection = { value: lightDirection }
    shader.uniforms.settlementDirection = { value: settlementDirection }
    shader.uniforms.settlementLight = settlementLight
    shader.uniforms.lightTransition = lightTransition
    shader.uniforms.orbitClouds = orbitClouds
    shader.uniforms.waterTime = waterTime
    shader.uniforms.waterDetail = waterDetail
    const elevationVarying = nativeTerrain ? 'varying float signedElevation;\n' : ''
    const elevationAttribute = nativeTerrain ? 'attribute float terrainElevation;\n' : ''
    shader.vertexShader = elevationAttribute + elevationVarying + 'varying vec3 bodyDirection;\n' + shader.vertexShader.replace(
      '#include <beginnormal_vertex>',
      '#include <beginnormal_vertex>\nbodyDirection = normal;\n' + (nativeTerrain ? 'signedElevation = terrainElevation;' : ''),
    )
    shader.fragmentShader = `
      uniform float terrainPhase;
      uniform vec3 terrainLightDirection;
      uniform vec3 settlementDirection;
      uniform float settlementLight;
      uniform float lightTransition;
      uniform float orbitClouds;
      varying vec3 bodyDirection;

    ` + elevationVarying + (nativeTerrain ? surfaceWaterGlsl : terrainHeightGlsl) + surfaceNoiseGlsl + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec3 p = normalize(bodyDirection);
      float elevation = ${nativeTerrain ? 'signedElevation' : 'sampleTerrain(p, terrainPhase)'};
      float coast = max(.3, fwidth(elevation));
      float land = smoothstep(-coast, coast, elevation);
      vec3 sea = ${nativeTerrain
        ? 'shadeOcean(p, elevation, transpose(mat3(viewMatrix)) * normalize(vViewPosition), terrainLightDirection)'
        : 'mix(vec3(.045, .23, .24), vec3(.008, .048, .128), clamp(-elevation / 450., 0., 1.))'};
      vec3 grass = mix(vec3(.065, .15, .068), vec3(.17, .23, .10), surfaceNoise(p * 171.));
      vec3 rock = vec3(.29, .24, .17);
      vec3 ground = mix(grass, rock, smoothstep(220., 920., elevation));
      ground = mix(ground, vec3(.37, .29, .17), (1. - smoothstep(0., 18., abs(elevation))) * .82);
      float footprint = length(fwidth(p));
      float detail = 1. - smoothstep(.2, 1.2, footprint * 450000.);
      float regionalDetail = 1. - smoothstep(.15, .8, footprint * 3200.);
      ground *= .94 + regionalDetail * (.33 * surfaceNoise(p * 3200.) - .12);
      ground *= .96 + detail * (.24 * surfaceNoise(p * 450000.) - .11);
      float daySide = smoothstep(-.15, .23, dot(p, terrainLightDirection));
      float weathering = surfaceNoise(p * 43. + vec3(8., 5., -4.));
      ground *= .84 + weathering * .34;
      float ice = smoothstep(.80, .98, abs(p.y) + (weathering - .5) * .105);
      float snow = smoothstep(825., 1240., elevation) * .65;
      vec3 surface = mix(sea, ground, land);
      surface = mix(surface, vec3(.59, .74, .78), max(ice * .86, snow * land));
      float clouds = surfaceNoise(p * 12. + vec3(11., -2., 9.)) +
        surfaceNoise(p * 58. + vec3(2., 3., -4.)) * .28;
      float cloudCover = smoothstep(.66, .92, clouds) * orbitClouds;
      surface = mix(surface, vec3(.69, .78, .84), cloudCover);
      diffuseColor.rgb *= surface * (.17 + daySide * .83);
    `).replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      float groundNight = 1. - smoothstep(-.26, .05, dot(p, terrainLightDirection));
      float centreDistance = length(p - settlementDirection);
      float width = max(.00000001, max(settlementLight, length(fwidth(p)) * .86));
      float core = 1. - smoothstep(width * .18, width, centreDistance);
      float halo = 1. - smoothstep(width * .3, width * 2.6, centreDistance);
      // Exposure keeps unresolved lights visible without enlarging the saved footprint.
      float energy = sqrt(min(1., settlementLight / width)) * lightTransition;
      totalEmissiveRadiance += vec3(1., .49, .17) * groundNight * energy *
        (core * core * .78 + halo * .15);
    `)
  }
  const updatePoint = new THREE.Vector3()
  const cache = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>()

  function height(normal: THREE.Vector3) {
    return elevationAt([normal.x, normal.y, normal.z])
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
    const indices: number[] = []
    const elevations: number[] = []

    for (let y = 0; y <= segments; y++) {
      for (let x = 0; x <= segments; x++) {
        direction(tile.face, tile.u + x * tile.span / segments, tile.v + y * tile.span / segments, updatePoint)
        const elevation = height(updatePoint)
        if (nativeTerrain) elevations.push(elevation)
        normals.push(updatePoint.x, updatePoint.y, updatePoint.z)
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
        if (nativeTerrain) elevations.push(elevations[vertex])
        for (let axis = i; axis < i + 3; axis++) {
          positions.push(positions[axis] - normals[axis] * skirt)
          normals.push(normals[axis])
        }
        if (index > 0) indices.push(edge[index - 1], start + index - 1, vertex, vertex, start + index - 1, start + index)
      })
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    if (nativeTerrain) geometry.setAttribute('terrainElevation', new THREE.Float32BufferAttribute(elevations, 1))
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
    orbitClouds.value = THREE.MathUtils.smoothstep(cameraRadius / radiusM - 1, .015, .4) * .81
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

  function dispose() {
    for (const mesh of cache.values()) mesh.geometry.dispose()
    cache.clear()
    material.dispose()
    group.clear()
  }

  function setLighting(sun: THREE.Vector3, settlement: THREE.Vector3 | undefined, footprintM: number, eye: THREE.Vector3) {
    lightDirection.copy(sun)
    settlementLight.value = settlement ? footprintM / radiusM : 0
    lightTransition.value = settlement ? THREE.MathUtils.smoothstep(eye.distanceTo(settlement), 4200, 8500) : 0
    if (settlement) settlementDirection.copy(settlement).normalize()
  }

  function setWaterTime(seconds: number, distance: number) {
    if (!nativeTerrain) return
    waterTime.value = seconds
    waterDetail.value = 1 - THREE.MathUtils.smoothstep(distance, 1800, 6000)
  }

  return { group, update, height, dispose, setLighting, setWaterTime }
}
