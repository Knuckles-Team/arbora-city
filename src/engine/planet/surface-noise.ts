export const surfaceNoiseGlsl = `
  float hashCell(vec3 p) {
    p = fract(p * .1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float surfaceNoise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(
      mix(mix(hashCell(i), hashCell(i+vec3(1,0,0)), f.x),
          mix(hashCell(i+vec3(0,1,0)), hashCell(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hashCell(i+vec3(0,0,1)), hashCell(i+vec3(1,0,1)), f.x),
          mix(hashCell(i+vec3(0,1,1)), hashCell(i+vec3(1,1,1)), f.x), f.y),
      f.z);
  }
`
