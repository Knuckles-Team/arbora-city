const lerp = (from: number, to: number, t: number) => from + (to - from) * t

function smoothstep(value: number, min: number, max: number) {
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)))
  return t * t * (3 - 2 * t)
}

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
      const veil = smoothstep(cloud, 0.38, 0.78)
      const emissive = veil ** 1.55 * (0.34 + 0.77 * dust)
      const tone = noise(x * 1.8 + 23, y * 1.8, z * 1.8, seed) * (palette.length - 1)
      const band = Math.floor(tone)
      const a = palette[band], b = palette[Math.min(band + 1, palette.length - 1)]
      const idx = (row * width + col) * 4
      for (let channel = 0; channel < 3; channel++) {
        const hue = lerp(a[channel], b[channel], tone - band)
        bytes[idx + channel] = Math.min(255, (channel === 0 ? 5 : 8) + hue * emissive)
      }
      bytes[idx + 3] = 255
    }
  }
  return bytes
}
