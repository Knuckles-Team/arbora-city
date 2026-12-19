// spec: CITY-RENDER-R014
import { atlasGlow } from './nebula-texture.js'
import * as THREE from 'three'
import { attribute, positionGeometry, cameraProjectionMatrix, modelViewMatrix, vec4, viewportSize, varying, uv, length, mix, vec3, pointUV, smoothstep, uniform } from 'three/tsl'
import { MeshBasicNodeMaterial, PointsNodeMaterial, type Node } from 'three/webgpu'
import { generateGalaxy, LIGHT_YEAR_M, type AtlasStar } from '../engine/galaxy/catalog.js'

export function createGalaxyLayer(seed: number) {
  const catalog = generateGalaxy(seed)
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(catalog.stars.length * 3)
  const colours = new Float32Array(catalog.stars.length * 3)
  const blue = new THREE.Color(0x799bff)
  const gold = new THREE.Color(0xffd9ab)
  const tint = new THREE.Color()
  for (const star of catalog.stars) {
    positions.set(star.positionLy, star.index * 3)
    tint.copy(blue).lerp(gold, star.warmth ** 0.55)
    colours.set([tint.r, tint.g, tint.b], star.index * 3)
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  const fade = uniform(1)
  const pixelRatio = uniform(1)
  const starColor = attribute('color', 'vec3')
  const material = new PointsNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: false })
  material.sizeNode = starColor.r.mul(1.8).add(2.2).mul(pixelRatio)
  material.colorNode = starColor
  material.opacityNode = smoothstep(0.02, 0.48, length((pointUV as unknown as Node<'vec2'>).sub(0.5))).oneMinus().mul(fade)
  const group = new THREE.Points(geometry, material)
  group.renderOrder = -5
  group.frustumCulled = false
  // The halo shares the atlas positions and inherits its translation and scale.
  const glow = uniform(0)
  const quad = new THREE.PlaneGeometry()
  const field = new THREE.InstancedBufferGeometry()
  field.index = quad.index
  field.setAttribute('position', quad.attributes.position)
  field.setAttribute('uv', quad.attributes.uv)
  field.setAttribute('centerLy', new THREE.InstancedBufferAttribute(positions, 3))
  field.instanceCount = catalog.stars.length
  const halo = new MeshBasicNodeMaterial({ blending: THREE.AdditiveBlending, transparent: true,
    depthWrite: false, depthTest: false })
  const center = attribute('centerLy', 'vec3')
  const clip = cameraProjectionMatrix.mul(modelViewMatrix.mul(vec4(center, 1)))
  const offset = positionGeometry.xy.mul(102).mul(pixelRatio).div(viewportSize).mul(clip.w)
  halo.vertexNode = clip.add(vec4(offset, 0, 0))
  const radius = varying(length(center))
  const core = smoothstep(1800, 10000, radius).oneMinus()
  halo.colorNode = mix(vec3(.22, .42, 1), vec3(1, .55, .21), core)
  const falloff = smoothstep(0, .5, length(uv().sub(.5))).oneMinus()
  halo.opacityNode = falloff.mul(falloff).mul(glow).mul(.0085)
  const light = new THREE.Mesh(field, halo)
  light.frustumCulled = false
  light.renderOrder = -6
  group.add(light)
  const projection = new THREE.Vector3()

  function position(originLy: THREE.Vector3, systemOffsetM: THREE.Vector3, distanceM: number, ratio: number) {
    group.scale.setScalar(LIGHT_YEAR_M / distanceM)
    group.position.copy(originLy).multiplyScalar(-group.scale.x).addScaledVector(systemOffsetM, -1 / distanceM)
    const value = THREE.MathUtils.smoothstep(distanceM / LIGHT_YEAR_M, 0.12, 1.8)
    fade.value = value
    glow.value = atlasGlow(distanceM)
    light.visible = glow.value > 0
    pixelRatio.value = ratio
    group.visible = value > 0
  }

  function project(star: AtlasStar | null, camera: THREE.PerspectiveCamera, element: HTMLElement) {
    projection.fromArray(star?.positionLy ?? [0, 0, 0])
      .multiplyScalar(group.scale.x)
      .add(group.position)
      .project(camera)
    if (Math.abs(projection.x) > 1 || Math.abs(projection.y) > 1 || Math.abs(projection.z) > 1) return null
    return {
      x: (projection.x + 1) * element.clientWidth / 2,
      y: (1 - projection.y) * element.clientHeight / 2,
    }
  }

  function pick(x: number, y: number, camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement) {
    if (!group.visible) return null
    let best: AtlasStar | null = null
    let gap = 16
    for (const star of catalog.stars) {
      const point = project(star, camera, canvas)
      if (!point) continue
      const distance = Math.hypot(point.x - x, point.y - y)
      if (distance >= gap) continue
      best = star
      gap = distance
    }
    return best
  }

  function placeLabels(camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement, selectedStar: AtlasStar, opacity: number) {
    const placements = [
      [document.querySelector<HTMLElement>('#galactic-center')!, null],
      [document.querySelector<HTMLElement>('#galactic-system')!, selectedStar],
    ] as const
    for (const [label, star] of placements) {
      const point = opacity > 0 ? project(star, camera, canvas) : null
      label.hidden = !point
      if (!point) continue
      label.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`
      label.style.opacity = String(opacity)
    }
  }

  return { catalog, group, position, pick, placeLabels }
}
