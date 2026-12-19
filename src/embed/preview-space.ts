import * as THREE from 'three'
import { uniform, color as colorNode, fwidth, length, mix, normalize, positionLocal, sin, smoothstep, texture, vec3 } from 'three/tsl'
import { MeshBasicNodeMaterial, MeshStandardNodeMaterial } from 'three/webgpu'
import { mulberry32 } from '../engine/core/prng.js'
import { surfaceNoise } from '../engine/planet/surface-noise.js'
import { bakeNebula } from './nebula-texture.js'

function nebulaTexture(bytes: Uint8Array<ArrayBuffer>, width: number, height: number) {
  const texture = new THREE.DataTexture(bytes, width, height, THREE.RGBAFormat)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}

export function createNebulaSky(seed: number) {
  const mapNode = texture(nebulaTexture(bakeNebula(seed, 512, 256), 512, 256))
  const material = new MeshBasicNodeMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false })
  const random = mulberry32(seed ^ 0x7a5277)
  const nebulaDirection = normalize(positionLocal)
  const dust = surfaceNoise(nebulaDirection.mul(156))
  const detail = surfaceNoise(nebulaDirection.mul(432))
  const filterDust = smoothstep(0.2, 0.8, length(fwidth(nebulaDirection)).mul(156)).oneMinus()
  // spec: CITY-WORLD-R122
  // spec: CITY-RENDER-R013
  const sun = uniform(new THREE.Vector3())
  const dusk = uniform(0)
  // spec: CITY-RENDER-R018
  const overcast = uniform(0)
  const air = uniform(0)
  const localUp = uniform(new THREE.Vector3())
  const elevation = nebulaDirection.dot(localUp)
  const daylight = mix(vec3(.82, .90, .94), vec3(.08, .36, .78), smoothstep(-.04, .65, elevation))
  const cloud = surfaceNoise(nebulaDirection.mul(5.7)).add(surfaceNoise(nebulaDirection.mul(17)).mul(.29)).add(dust.mul(.09))
  const vapour = smoothstep(.66, .91, cloud).mul(smoothstep(.01, .16, elevation))
  // spec: CITY-RENDER-R014
  const local = uniform(1)
  const radiation = mix(vec3(.001, .002, .006), vec3(.004, .002, .006), smoothstep(.32, .68, mapNode.a))
  const clouds = mapNode.rgb.mul(filterDust.mul(dust.sub(0.5).mul(0.49).add(detail.sub(0.5).mul(0.2))).add(1))
  const background = radiation.add(clouds.mul(local.mul(.77).add(.004)))
  const towardsSun = nebulaDirection.dot(sun)
  const haze = smoothstep(.64, 1, towardsSun).mul(.31).add(smoothstep(.994, .9997, towardsSun).mul(.6))
  const illuminated = mix(daylight, vec3(1, .985, .93), vapour).add(vec3(1, .73, .39).mul(haze))
  const twilight = mix(vec3(.052, .071, .16), vec3(.002, .008, .032), smoothstep(0, .55, elevation))
  material.colorNode = mix(mix(background, mix(illuminated, vec3(.34,.42,.5).add(vapour.mul(.15)), overcast), air), twilight.add(background.mul(.13)), dusk)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 24), material)
  sky.frustumCulled = false
  sky.renderOrder = -100
  const positions: number[] = []
  const colors: number[] = []
  for (let i = 0; i < 7200; i++) {
    const y = random() * 2 - 1
    const angle = 2 * Math.PI * random()
    const radial = Math.sqrt(1 - y * y)
    positions.push(5.7 * Math.cos(angle) * radial, 5.7 * y, 5.7 * Math.sin(angle) * radial)
    const intensity = .04 + random() ** 5 * .96
    const warm = random()
    colors.push(intensity * (.57 + .55 * warm), intensity * .81, intensity * (1.28 - .72 * warm))
  }
  const starGeometry = new THREE.BufferGeometry()
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  starGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    size: 1.4,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    opacity: .8,
    depthWrite: false,
  }))
  stars.renderOrder = -99
  stars.frustumCulled = false
  const group = new THREE.Group()
  group.add(sky, stars)
  function refine(onReady: (width: number, height: number) => void) {
    // Vite emits this worker independently, so a sharper sky never blocks navigation.
    if (typeof Worker === 'undefined') return
    let worker: Worker
    try {
      worker = new Worker(new URL('./nebula-worker.ts', import.meta.url), { type: 'module' })
    } catch {
      return
    }
    const width = 2048, height = 1024
    worker.addEventListener('message', (event: MessageEvent<ArrayBuffer>) => {
      const oldMap = mapNode.value
      mapNode.value = nebulaTexture(new Uint8Array(event.data), width, height)
      oldMap.dispose()
      worker.terminate()
      onReady(width, height)
    }, { once: true })
    worker.addEventListener('error', () => worker.terminate(), { once: true })
    worker.postMessage({ seed, width, height })
  }

  return { group, material, stars, refine, air, overcast, local, localUp, sun, dusk }
}

export function makePhotosphere(color: THREE.Color) {
  const material = new MeshBasicNodeMaterial({ transparent: true })
  const p = normalize(positionLocal)
  const detail = smoothstep(0.15, 0.7, length(fwidth(p)).mul(32)).oneMinus()
  const granules = surfaceNoise(p.mul(33).add(surfaceNoise(p.mul(8)).mul(4)))
  const cells = surfaceNoise(p.mul(85))
  const hot = smoothstep(0.2, 0.86, detail.mul(granules.mul(0.76).add(cells.mul(0.24))).add(detail.oneMinus().mul(0.63)))
  const base = colorNode(color).mul(hot.mul(0.89).add(0.52))
  material.colorNode = mix(base, vec3(1, 0.92, 0.69), hot.mul(0.43))
  return material
}

export function makeCorona(color: THREE.Color) {
  const size = 128
  const data = new Uint8Array(size * size * 4)
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const x = (col + .5) / size * 2 - 1
      const y = (row + .5) / size * 2 - 1
      const radius = Math.hypot(x, y)
      const angle = Math.atan2(y, x)
      const boundary = .391 + .007 * Math.sin(11 * angle) + .003 * Math.sin(27 * angle)
      const rim = Math.exp(-Math.abs(radius - boundary) * 115)
      const glow = .55 * Math.exp(-Math.max(0, radius - boundary) * 18)
      const ray = .72 + .24 * Math.sin(5 * angle + Math.sin(angle * 13))
      const intensity = Math.min(1, (rim * .72 + glow) * ray * (1 - THREE.MathUtils.smoothstep(radius, .7, 1)))
      const i = (row * size + col) * 4
      data[i] = data[i + 1] = data[i + 2] = 255
      data[i + 3] = Math.round(255 * intensity)
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.needsUpdate = true
  const material = new THREE.SpriteMaterial({ map: texture, color, blending: THREE.AdditiveBlending, depthWrite: false })
  const corona = new THREE.Sprite(material)
  return { corona, dispose: () => { material.dispose(); texture.dispose() } }
}


export function makePlanetMaterial(color: THREE.Color, giant: boolean) {
  const material = new MeshStandardNodeMaterial({ roughness: giant ? 0.55 : 0.9, emissive: color, emissiveIntensity: 0.17 })
  const p = normalize(positionLocal)
  const grain = surfaceNoise(p.mul(19))
  const pattern = giant ? sin(p.y.mul(31).add(grain.mul(3))) : grain.mul(2).sub(1)
  const strength = smoothstep(0.05, 0.25, length(fwidth(p))).oneMinus()
  material.colorNode = colorNode(color).mul(strength.mul(pattern).mul(0.28).add(0.92))
  return material
}
