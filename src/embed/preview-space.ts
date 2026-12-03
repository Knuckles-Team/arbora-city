import * as THREE from 'three'
import { mulberry32 } from '../engine/core/prng.js'
import { surfaceNoiseGlsl } from '../engine/planet/surface-noise.js'

const width = 512
const height = 256
const palette = [[181, 70, 45], [123, 59, 160], [199, 146, 57], [60, 104, 160]] as const

function hash(x: number, y: number, z: number, seed: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2246822519) ^ seed
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function noise(x: number, y: number, z: number, seed: number) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z)
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const dx = smooth(x - ix), dy = smooth(y - iy), dz = smooth(z - iz)
  const mix = THREE.MathUtils.lerp
  return mix(
    mix(mix(hash(ix, iy, iz, seed), hash(ix + 1, iy, iz, seed), dx),
      mix(hash(ix, iy + 1, iz, seed), hash(ix + 1, iy + 1, iz, seed), dx), dy),
    mix(mix(hash(ix, iy, iz + 1, seed), hash(ix + 1, iy, iz + 1, seed), dx),
      mix(hash(ix, iy + 1, iz + 1, seed), hash(ix + 1, iy + 1, iz + 1, seed), dx), dy), dz,
  )
}

/** A deterministic, mipmapped sky sampled once per pixel during rendering. */
export function createNebulaSky(seed: number) {
  const bytes = new Uint8Array(width * height * 4)
  const random = mulberry32(seed ^ 0x7a5277)
  for (let row = 0; row < height; row++) {
    const latitude = Math.PI * (row + 0.5) / height
    const y = Math.cos(latitude)
    for (let col = 0; col < width; col++) {
      const longitude = (col + 0.5) * Math.PI * 2 / width
      const x = Math.cos(longitude) * Math.sin(latitude)
      const z = Math.sin(longitude) * Math.sin(latitude)
      const twist = noise(x * 3 + 18, y * 3, z * 3, seed)
      let cloud = 0
      let amplitude = 0.53
      let scale = 4
      for (let octave = 0; octave < 5; octave++) {
        cloud += amplitude * noise((x + twist * 0.45) * scale, (y - twist * 0.3) * scale, z * scale, seed)
        scale *= 2.13
        amplitude *= 0.5
      }
      const dust = noise(x * 19, y * 19 + 7, z * 19, seed)
      const veil = THREE.MathUtils.smoothstep(cloud, 0.38, 0.78)
      const emissive = veil ** 1.55 * (0.34 + 0.77 * dust)
      const tone = noise(x * 1.8 + 23, y * 1.8, z * 1.8, seed) * (palette.length - 1)
      const band = Math.floor(tone)
      const a = palette[band], b = palette[Math.min(band + 1, palette.length - 1)]
      const idx = (row * width + col) * 4
      for (let channel = 0; channel < 3; channel++) {
        const hue = THREE.MathUtils.lerp(a[channel], b[channel], tone - band)
        bytes[idx + channel] = Math.min(255, (channel === 0 ? 5 : 8) + hue * emissive)
      }
      bytes[idx + 3] = 255
    }
  }
  const texture = new THREE.DataTexture(bytes, width, height, THREE.RGBAFormat)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.needsUpdate = true
  const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide, depthTest: false, depthWrite: false })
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
  return { group, material, stars }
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
