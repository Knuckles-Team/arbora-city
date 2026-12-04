/**
 * @file surface-noise.ts
 * @description The cell-hash value noise every body-fixed surface shader reads, as one node function that
 * compiles to WGSL on `webgpu` and to GLSL on `webgl2` (CITY-RENDER-R001.2).
 */
// spec: CITY-RENDER-R001.2
import { Fn, dot, fract, floor, mix, vec3 } from 'three/tsl'
import type { Node } from 'three/webgpu'

const hashCell = Fn(([q]: [Node<'vec3'>]) => {
  const p = fract(q.mul(0.1031)).toVar()
  p.addAssign(dot(p, p.yzx.add(33.33)))
  return fract(p.x.add(p.y).mul(p.z))
})

/** Smooth value noise in [0, 1] at a point; the lattice has unit cells. */
export const surfaceNoise = Fn(([p]: [Node<'vec3'>]) => {
  const i = floor(p)
  const f0 = fract(p)
  const f = f0.mul(f0).mul(f0.mul(-2).add(3))
  const corner = (x: number, y: number, z: number) => hashCell(i.add(vec3(x, y, z)))
  return mix(
    mix(mix(corner(0, 0, 0), corner(1, 0, 0), f.x), mix(corner(0, 1, 0), corner(1, 1, 0), f.x), f.y),
    mix(mix(corner(0, 0, 1), corner(1, 0, 1), f.x), mix(corner(0, 1, 1), corner(1, 1, 1), f.x), f.y),
    f.z,
  )
})
