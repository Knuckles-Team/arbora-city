// spec: CITY-RENDER-R014
import { LIGHT_YEAR_M } from '../engine/galaxy/catalog.js'

export type SkyScale = 'air' | 'local' | 'deep'
export function skyTransition(from: SkyScale, distance: number): SkyScale {
  if (!Number.isFinite(distance) || distance <= 0) throw new Error('INVALID_SKY_DISTANCE')
  const next = distance < 180000 ? 'air' : distance < 1000 * LIGHT_YEAR_M ? 'local' : 'deep'
  return from === next ? from : next
}

export function atlasGlow(distance: number) {
  return smoothstep(distance / LIGHT_YEAR_M, 500, 12000)
}

export function localEmission(distance: number) {
  return 1 - smoothstep(Math.log10(distance / LIGHT_YEAR_M), -1, 3)
}

const lerp = (from: number, to: number, t: number) => from + (to - from) * t

function smoothstep(value: number, min: number, max: number) {
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)))
  return t * t * (3 - 2 * t)
}

const palette = [[245, 98, 69], [167, 72, 149], [80, 108, 211], [48, 206, 217]] as const

function hash(x: number, y: number, z: number, seed: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2246822519) ^ seed
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function noise(x: number, y: number, z: number, seed: number) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z)
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const dx = smooth(x - ix), dy = smooth(y - iy), dz = smooth(z - iz)
  const mix = lerp
  return mix(
    mix(mix(hash(ix, iy, iz, seed), hash(ix + 1, iy, iz, seed), dx),
      mix(hash(ix, iy + 1, iz, seed), hash(ix + 1, iy + 1, iz, seed), dx), dy),
    mix(mix(hash(ix, iy, iz + 1, seed), hash(ix + 1, iy, iz + 1, seed), dx),
      mix(hash(ix, iy + 1, iz + 1, seed), hash(ix + 1, iy + 1, iz + 1, seed), dx), dy), dz,
  )
}


export function bakeNebula(seed: number, width: number, height: number) {
  const bytes = new Uint8Array(width * height * 4)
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
      // Warped molecular clouds absorb the brighter emission behind them.
      const lane = noise(x * 7 + 3 * twist, y * 7 + cloud * 2, z * 7, seed ^ 173)
      const density = lane * .69 + dust * .22 + noise(x * 52, y * 52, z * 52, seed) * .09
      const transmission = 1 - .96 * smoothstep(density, .49, .69)
      const filament = Math.max(0, 1 - Math.abs(density - .49) * 15)
      const veil = smoothstep(cloud, .33, .79)
      const emissive = veil ** 1.65 * (.39 + .74 * dust + filament * .36) * transmission
      const hot = smoothstep(cloud, .56, .81) * (.37 + filament * .63) * transmission
      const tone = noise(x * 1.8 + 23, y * 1.8, z * 1.8, seed) * (palette.length - 1)
      const band = Math.floor(tone)
      const a = palette[band], b = palette[Math.min(band + 1, palette.length - 1)]
      const idx = (row * width + col) * 4
      for (let channel = 0; channel < 3; channel++) {
        const hue = lerp(a[channel], b[channel], tone - band)
        bytes[idx + channel] = Math.min(255, hue * emissive + hot * (channel === 2 ? 115 : 156))
      }
      // Alpha carries a separate false-colour radiation field, behind the local gas.
      const cmb = noise(x * 6, y * 6, z * 6, seed ^ 9821) * .42 +
        noise(x * 24, y * 24, z * 24, seed ^ 872) * .34 + noise(x * 73, y * 73, z * 73, seed ^ 619) * .24
      bytes[idx + 3] = Math.round(cmb * 255)
    }
  }
  return bytes
}
