// spec: CITY-PLANET-R016
// spec: CITY-PLANET-R018
import { column } from '../engine/planet/aircolumn.js'
import { shells } from './preview-aircolumn.js'
import { createDrainage } from './preview-drainage.js'
// spec: CITY-RENDER-R017
import * as THREE from 'three'
import { LIGHT_YEAR_M } from '../engine/galaxy/catalog.js'
import { createTerrainService, type TerrainService } from '../engine/planet/terrain-service.js'
// spec: CITY-PLANET-R020.1
import { LEAF_CELL_M, planetScale } from '../engine/planet/planetScale.js'
import { selectBricks, type BrickSelection, type SelectCamera, type SelectTarget } from '../engine/planet/brickSelect.js'
import { waterFeaturesFor, type WaterFeatures } from '../engine/planet/surface-water.js'
import type { NativeElevation } from '../engine/planet/starter-world.js'
import { type BodyVector, type Settlement } from '../engine/planet/settlement.js'
import { createSettlementLayer } from './preview-settlement.js'
import { makeCorona, makePhotosphere, makePlanetMaterial } from './preview-space.js'

// spec: CITY-WORLD-R122
const circle = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 257 }, (_, index) => {
  const radians = index * Math.PI / 128
  return new THREE.Vector3(Math.cos(radians), 0, Math.sin(radians))
}))
const unitSphere = new THREE.SphereGeometry(1, 32, 20)
const starSphere = new THREE.SphereGeometry(1, 80, 56)

export const SUN_RADIUS_M = 696_340_000

const worldColors = [0x719dca, 0x64bf9c, 0xca7547, 0xe1b38a, 0xa583cb, 0x69a8ce]

function makeSurvey(ground: TerrainService, direction: BodyVector) {
  const survey = new THREE.Group()
  const site = ground.site(direction)
  const lines: number[] = []
  const sample = (east: number, south: number) => site.localSurfaceAt(east, south, 0.08)
  for (let line = -40; line <= 40; line += 10) {
    for (let step = -40; step < 40; step += 5) {
      lines.push(...sample(line, step), ...sample(line, step + 5))
      lines.push(...sample(step, line), ...sample(step + 5, line))
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3))
  const grid = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: 0xb2d4a9 }))
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.8, 0.8), new THREE.MeshStandardMaterial({ color: 0xf0bb75 }))
  post.position.y = 1.9
  survey.add(grid, post)
  const origin = new THREE.Vector3(...site.bodyPoint)
  const axis = (vector: [number, number, number]) =>
    new THREE.Vector3(...site.frame.toBody(vector)).sub(origin).normalize()
  survey.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(axis([1, 0, 0]), axis([0, 1, 0]), axis([0, 0, 1])))
  return { survey, origin, dispose: () => {
    grid.geometry.dispose()
    grid.material.dispose()
    post.geometry.dispose()
    post.material.dispose()
  } }
}

export function createPreviewSystem(seed: number, index: number, nativeElevation?: NativeElevation, water: WaterFeatures = waterFeaturesFor('low')) {
  // spec: CITY-WORLD-R141
  const ground = createTerrainService({ seed, index, nativeElevation, water })
  const world = ground.world
  // spec: CITY-PLANET-R020.1: the home body's brick-tree scale — the level count, the exact root edge and the
  // world-constant leaf the recipe stores.
  const homeScale = planetScale(world.home.radiusM, LEAF_CELL_M)
  const terrain = ground.mesh
  let survey = makeSurvey(ground, world.site.direction)
  let settlement: ReturnType<typeof createSettlementLayer> | undefined
  const orbitGroup = new THREE.Group()
  const group = new THREE.Group()
  const temperature = [0xffa73e, 0xff672c, 0xffdc82, 0xadcfff][index % 4]
  const starColor = new THREE.Color(temperature)
  const solar = new THREE.Mesh(starSphere, makePhotosphere(starColor))
  const { corona, dispose: disposeCorona } = makeCorona(starColor)
  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xe4c6a3, side: THREE.DoubleSide, transparent: true, opacity: 0.58 })
  const ringGeometry = new THREE.RingGeometry(1.28, 2.1, 96)
  const orbitMaterial = new THREE.LineBasicMaterial({ color: 0x426479, transparent: true })
  const planetMarkers = world.planets.map((planet, planetIndex) => {
    const orbit = new THREE.Line(circle, orbitMaterial)
    const color = new THREE.Color(worldColors[planetIndex % worldColors.length])
    const marker = new THREE.Mesh(unitSphere, makePlanetMaterial(color, planet.kind === 'giant'))
    const ring = planet.kind === 'giant' ? new THREE.Mesh(ringGeometry, ringMaterial) : null
    if (ring) {
      ring.rotation.x = Math.PI * 0.42
      marker.add(ring)
    }
    orbitGroup.add(orbit, marker)
    return {
      planet, orbit, marker,
      centre: new THREE.Vector3(planet.orbitM * Math.cos(planet.phase), 0, planet.orbitM * Math.sin(planet.phase)),
    }
  })
  const homeCentre = planetMarkers.find(entry => entry.planet === world.home)!.centre
  const radius = world.planets.at(-1)!.orbitM
  orbitGroup.add(solar, corona)
  const profiles=world.planets.map(column)
  const air=shells(profiles[1])
  group.add(air.group)
  const drainage = createDrainage(ground)
  group.add(terrain.group, orbitGroup, survey.survey, drainage.group)

  function setSurvey(direction: BodyVector) {
    group.remove(survey.survey)
    survey.dispose()
    survey = makeSurvey(ground, direction)
    group.add(survey.survey)
  }

  function setSettlement(record: Settlement, construction = false) {
    if (settlement) {
      group.remove(settlement.group)
      settlement.dispose()
    }
    settlement = createSettlementLayer(world, record, construction)
    group.add(settlement.group)
  }

  function update(distance: number, centre: THREE.Vector3, target: THREE.Vector3, eye: THREE.Vector3, projectionPixels: number, light: THREE.Vector3, waterSeconds: number) {
    const scale = 1 / distance
    const planetRadius = world.home.radiusM
    const visibleRadius = planetRadius * 110
    terrain.group.visible = distance < visibleRadius && eye.length() - planetRadius < visibleRadius
    const refining = terrain.group.visible && terrain.update(eye, target, scale, projectionPixels)
    air.group.position.copy(target).multiplyScalar(-scale)
    air.group.scale.setScalar(planetRadius*scale)
    air.group.visible=terrain.group.visible && eye.length()>planetRadius+profiles[1].bands[3].top
    drainage.update(target,scale)
    if (drainage.group.visible) terrain.orbitClouds.value *= .1
    terrain.setWaterTime(waterSeconds, distance)
    terrain.setLighting(light, settlement?.origin, settlement?.footprintM ?? 0, eye)

    orbitGroup.position.copy(centre).negate().multiplyScalar(scale)
    const orbitFade = THREE.MathUtils.smoothstep(distance, planetRadius * 18, planetRadius * 90)
    const systemFade = 1 - THREE.MathUtils.smoothstep(distance, radius * 6, radius * 25)
    // At interstellar distance the atlas draws the very same star as a point.
    orbitMaterial.opacity = orbitFade * systemFade
    solar.material.opacity = 1 - THREE.MathUtils.smoothstep(distance / LIGHT_YEAR_M, 0.12, 1.8)
    orbitGroup.visible = orbitMaterial.opacity > 0.001 || solar.material.opacity > 0.001
    const solarSize = Math.max(SUN_RADIUS_M * scale, 0.014)
    solar.scale.setScalar(solarSize)
    corona.scale.setScalar(solarSize * 5.17)
    corona.material.opacity = solar.material.opacity
    corona.visible = distance < LIGHT_YEAR_M * 0.12
    for (const { planet, orbit, marker, centre: planetCentre } of planetMarkers) {
      orbit.visible = orbitMaterial.opacity > 0.001
      orbit.scale.setScalar(planet.orbitM * scale)
      marker.position.copy(planetCentre).multiplyScalar(scale)
      marker.visible = systemFade > 0.05 && (planet !== world.home || !terrain.group.visible)
      marker.scale.setScalar(Math.max(planet.radiusM * scale, planet === world.home ? 0.007 : 0.005))
    }

    survey.survey.position.copy(survey.origin).sub(target).multiplyScalar(scale)
    survey.survey.scale.setScalar(scale)
    survey.survey.visible = !settlement && survey.origin.distanceTo(eye) < 2400
    settlement?.update(target, scale, eye, light, waterSeconds)
    return refining
  }

  // spec: CITY-PLANET-R020.4 -- the CPU copy of the selection serves tests and the session
  // server (the row's Shape); the WGSL mirror and CITY-PLANET-R020.10's planetFrame own the
  // production call at render scale. The preview carries the previous selection so repeated
  // calls keep the split/merge hysteresis.
  let lastBrickSelection: BrickSelection | undefined
  function selectBricksFor(camera: SelectCamera, target: SelectTarget): BrickSelection {
    lastBrickSelection = selectBricks(camera, target, lastBrickSelection)
    return lastBrickSelection
  }

  function dispose() {
    air.dispose()
    drainage.dispose()
    ground.dispose()
    solar.material.dispose()
    disposeCorona()
    ringGeometry.dispose()
    ringMaterial.dispose()
    orbitMaterial.dispose()
    planetMarkers.forEach(({ marker }) => marker.material.dispose())
    survey.dispose()
    settlement?.dispose()
    group.clear()
  }

  // spec: CITY-RENDER-R018
  return { profiles, drainage, get district() { return settlement }, world, homeScale, group, radius, homeCentre, terrain, update, dispose, setSurvey, setSettlement, selectBricks: selectBricksFor }
}
