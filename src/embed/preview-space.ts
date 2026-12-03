import * as THREE from 'three'
import { mulberry32 } from '../engine/core/prng.js'
import { surfaceNoiseGlsl } from '../engine/planet/surface-noise.js'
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
  const material = new THREE.MeshBasicMaterial({
    map: nebulaTexture(bakeNebula(seed, 512, 256), 512, 256),
    side: THREE.BackSide, depthTest: false, depthWrite: false,
  })
  const random = mulberry32(seed ^ 0x7a5277)
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 skyDirection;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nskyDirection = position;',
    )
    shader.fragmentShader = 'varying vec3 skyDirection;\n' + surfaceNoiseGlsl + shader.fragmentShader.replace(
      '#include <map_fragment>', `
        #include <map_fragment>
        vec3 nebulaDirection = normalize(skyDirection);
        float dust = surfaceNoise(nebulaDirection * 156.);
        float detail = surfaceNoise(nebulaDirection * 432.);
        float filterDust = 1. - smoothstep(.2, .8, length(fwidth(nebulaDirection)) * 156.);
        diffuseColor.rgb *= 1. + filterDust * ((dust - .5) * .49 + (detail - .5) * .2);
      `,
    )
  }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 24), material)
  sky.frustumCulled = false
  sky.renderOrder = -100
  const positions: number[] = []
  const colors: number[] = []
  for (let i = 0; i < 2700; i++) {
    const y = random() * 2 - 1
    const angle = 2 * Math.PI * random()
    const radial = Math.sqrt(1 - y * y)
    positions.push(5.7 * Math.cos(angle) * radial, 5.7 * y, 5.7 * Math.sin(angle) * radial)
    const intensity = .11 + random() ** 2.6 * .55
    colors.push(intensity * (.7 + .3 * random()), intensity * .85, intensity)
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
      const oldMap = material.map
      material.map = nebulaTexture(new Uint8Array(event.data), width, height)
      oldMap?.dispose()
      worker.terminate()
      onReady(width, height)
    }, { once: true })
    worker.addEventListener('error', () => worker.terminate(), { once: true })
    worker.postMessage({ seed, width, height })
  }

  return { group, material, stars, refine }
}

export function makePhotosphere(color: THREE.Color) {
  const material = new THREE.MeshBasicMaterial({ color, transparent: true })
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 solarDirection;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nsolarDirection = normalize(position);',
    )
    shader.fragmentShader = 'varying vec3 solarDirection;\n' + surfaceNoiseGlsl + shader.fragmentShader.replace(
      '#include <color_fragment>', `
        #include <color_fragment>
        vec3 p = normalize(solarDirection);
        float detail = 1. - smoothstep(.15, .7, length(fwidth(p)) * 32.);
        float granules = surfaceNoise(p * 33. + surfaceNoise(p * 8.) * 4.);
        float cells = surfaceNoise(p * 85.);
        float hot = smoothstep(.2, .86, detail * (.76 * granules + .24 * cells) + (1. - detail) * .63);
        diffuseColor.rgb *= .52 + hot * .89;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .92, .69), hot * .43);
      `,
    )
  }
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
  const material = new THREE.MeshStandardMaterial({ color, roughness: giant ? 0.55 : 0.9, emissive: color, emissiveIntensity: 0.17 })
  material.customProgramCacheKey = () => giant ? 'giant' : 'solid'
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 worldBodyDirection;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nworldBodyDirection = position;',
    )
    shader.fragmentShader = 'varying vec3 worldBodyDirection;\n' + surfaceNoiseGlsl + shader.fragmentShader.replace(
      '#include <color_fragment>', `
        #include <color_fragment>
        vec3 p = normalize(worldBodyDirection);
        float sampleGrain = surfaceNoise(p * 19.);
        float pattern = ${giant ? 'sin(p.y * 31. + sampleGrain * 3.)' : 'sampleGrain * 2. - 1.'};
        float strength = 1. - smoothstep(.05, .25, length(fwidth(p)));
        diffuseColor.rgb *= .92 + strength * pattern * .28;
      `,
    )
  }
  return material
}
