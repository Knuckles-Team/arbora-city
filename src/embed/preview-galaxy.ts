import * as THREE from 'three'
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
  const material = new THREE.ShaderMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: { opacity: { value: 1 }, pixelRatio: { value: 1 } },
    vertexShader: `
      uniform float pixelRatio;
      varying vec3 starColor;
      void main() {
        starColor = color;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_PointSize = (2.2 + color.r * 1.8) * pixelRatio;
      }
    `,
    fragmentShader: `
      uniform float opacity;
      varying vec3 starColor;
      void main() {
        float strength = 1. - smoothstep(.02, .48, length(gl_PointCoord - .5));
        if (strength <= .002) discard;
        gl_FragColor = vec4(starColor, strength * opacity);
        #include <colorspace_fragment>
      }
    `,
  })
  const group = new THREE.Points(geometry, material)
  group.renderOrder = -5
  group.frustumCulled = false
  const projection = new THREE.Vector3()

  function position(originLy: THREE.Vector3, systemOffsetM: THREE.Vector3, distanceM: number, pixelRatio: number) {
    group.scale.setScalar(LIGHT_YEAR_M / distanceM)
    group.position.copy(originLy).multiplyScalar(-group.scale.x).addScaledVector(systemOffsetM, -1 / distanceM)
    const opacity = THREE.MathUtils.smoothstep(distanceM / LIGHT_YEAR_M, 0.12, 1.8)
    material.uniforms.opacity.value = opacity
    material.uniforms.pixelRatio.value = pixelRatio
    group.visible = opacity > 0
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
