/**
 * @file terrain-material.ts
 * @description The spherical terrain's one node material (CITY-RENDER-R001.2). The fragment colour is built
 * from the body direction: terrain, sea, ice, clouds and the night-side settlement lights. It replaces the
 * GLSL patch of the earlier terrain with a node graph that compiles to WGSL on `webgpu` and to GLSL on `webgl2`.
 */
// spec: CITY-RENDER-R001.2
import { Vector3 } from 'three'
import { Fn, abs, attribute, cameraWorldMatrix, clamp, dot, float, fwidth, length, max, min, mix, normalize, positionViewDirection, smoothstep, sqrt, transformDirection, uniform, vec3 } from 'three/tsl'
import { MeshStandardNodeMaterial } from 'three/webgpu'
import { sampleTerrain } from './starter-world.js'
import { surfaceNoise } from './surface-noise.js'
import { createOcean, type Ocean, type WaterFeatures } from './surface-water.js'

/** The values the caller writes each frame; each `.value` is a live node uniform. */
export interface TerrainUniforms {
  readonly lightDirection: Vector3
  readonly settlementDirection: Vector3
  readonly settlementLight: { value: number }
  readonly lightTransition: { value: number }
  readonly orbitClouds: { value: number }
  // spec: CITY-RENDER-R018
  readonly snowCover: { value: number }
  readonly waterTime: { value: number }
  readonly waterDetail: { value: number }
  /** The body's ocean: `splash` starts a ripple, `features` says which nearby-water effects are in the graph. */
  readonly ocean: Ocean
}

/** Build the terrain material; `nativeTerrain` reads the baked elevation attribute instead of the starter field. */
export function createTerrainMaterial(phase: number, nativeTerrain: boolean, radiusM: number, water: WaterFeatures): { material: MeshStandardNodeMaterial; uniforms: TerrainUniforms } {
  const material = new MeshStandardNodeMaterial({ roughness: 0.85 })
  const lightDirection = new Vector3(0, 1, 0)
  const settlementDirection = new Vector3(0, 1, 0)
  const lightDir = uniform(lightDirection)
  const settlementDir = uniform(settlementDirection)
  const settlementLight = uniform(0)
  const lightTransition = uniform(0)
  const snowCover = uniform(0)
  const orbitClouds = uniform(0)
  const ocean = createOcean(water, radiusM)
  const waterTime = ocean.time
  const waterDetail = ocean.detail
  const p = normalize(attribute('normal', 'vec3'))
  const elevation = nativeTerrain ? attribute('terrainElevation', 'float') : sampleTerrain(p, float(phase))
  const eyeDirection = transformDirection(positionViewDirection, cameraWorldMatrix)

  material.colorNode = Fn(() => {
    const coast = max(0.3, fwidth(elevation))
    const land = smoothstep(coast.negate(), coast, elevation)
    const sea = nativeTerrain
      ? ocean.shade(p, elevation, eyeDirection, lightDir)
      : mix(vec3(0.045, 0.23, 0.24), vec3(0.008, 0.048, 0.128), clamp(elevation.negate().div(450), 0, 1))
    // spec: CITY-RENDER-R013
    const grass = mix(vec3(.025, .138, .092), vec3(.24, .38, .107), surfaceNoise(p.mul(171)))
    const rock = vec3(0.29, 0.24, 0.17)
    let ground = mix(grass, rock, smoothstep(220, 920, elevation))
    ground = mix(ground, vec3(0.37, 0.29, 0.17), smoothstep(0, 18, abs(elevation)).oneMinus().mul(0.82))
    const footprint = length(fwidth(p))
    const detail = smoothstep(0.2, 1.2, footprint.mul(450000)).oneMinus()
    const regionalDetail = smoothstep(0.15, 0.8, footprint.mul(3200)).oneMinus()
    ground = ground.mul(regionalDetail.mul(surfaceNoise(p.mul(3200)).mul(0.33).sub(0.12)).add(0.94))
    ground = ground.mul(detail.mul(surfaceNoise(p.mul(450000)).mul(0.24).sub(0.11)).add(0.96))
    const daySide = smoothstep(-0.15, 0.23, dot(p, lightDir))
    const weathering = surfaceNoise(p.mul(43).add(vec3(8, 5, -4)))
    ground = ground.mul(weathering.mul(0.34).add(0.84))
    const ice = smoothstep(0.8, 0.98, abs(p.y).add(weathering.sub(0.5).mul(0.105)))
    const snow = smoothstep(825, 1240, elevation).mul(0.65)
    let surface = mix(sea, ground, land)
    surface = mix(surface, vec3(0.59, 0.74, 0.78), max(ice.mul(0.86), snow.mul(land)))
    const clouds = surfaceNoise(p.mul(12).add(vec3(11, -2, 9))).add(surfaceNoise(p.mul(58).add(vec3(2, 3, -4))).mul(0.28))
    const cover = smoothstep(.69, 1.01, clouds.add(weathering.mul(.14))).mul(orbitClouds)
    const shade = surfaceNoise(p.mul(12).add(vec3(11.06, -2, 9.1)))
    surface = mix(surface, vec3(.82,.89,.96), snowCover.mul(land))
    surface = surface.mul(smoothstep(.52, .88, shade).mul(orbitClouds).mul(-.29).add(1))
    surface = mix(surface, vec3(0.69, 0.78, 0.84), cover)
    return surface.mul(daySide.mul(0.83).add(0.17))
  })()

  material.emissiveNode = Fn(() => {
    const groundNight = smoothstep(-0.26, 0.05, dot(p, lightDir)).oneMinus()
    const centreDistance = length(p.sub(settlementDir))
    const width = max(0.00000001, max(settlementLight, length(fwidth(p)).mul(0.86)))
    const core = smoothstep(width.mul(0.18), width, centreDistance).oneMinus()
    const halo = smoothstep(width.mul(0.3), width.mul(2.6), centreDistance).oneMinus()
    // Exposure keeps unresolved lights visible without enlarging the saved footprint.
    const energy = sqrt(min(1, settlementLight.div(width))).mul(lightTransition)
    const limb = clamp(dot(eyeDirection, p), 0, 1).oneMinus().pow(3).mul(orbitClouds)
    const scatter = vec3(.11, .43, .94).mul(limb).mul(groundNight.mul(-.86).add(1))
    return scatter.add(vec3(1, 0.49, 0.17).mul(groundNight.mul(energy).mul(core.mul(core).mul(0.78).add(halo.mul(0.15)))))
  })()
  return { material, uniforms: { lightDirection, settlementDirection, settlementLight, lightTransition, orbitClouds, snowCover, waterTime, waterDetail, ocean } }
}
