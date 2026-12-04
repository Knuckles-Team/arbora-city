/**
 * @file surface-water.ts
 * @description Body-fixed ocean shading as a node function (CITY-RENDER-R001.2). Elevation provides the shared
 * shoreline datum. The Fresnel blend is adapted from Martin Renou's water shader; see THIRD_PARTY_NOTICES.md.
 */
// spec: CITY-RENDER-R001.2
import { Fn, clamp, dot, exp, fwidth, length, max, mix, normalize, pow, reflect, sin, smoothstep, vec3 } from 'three/tsl'
import type { Node } from 'three/webgpu'

/** The ocean colour at a surface point. All inputs are nodes; `time` and `detail` are the water uniforms. */
export const shadeOcean = Fn(([direction, elevation, viewDirection, lightDirection, time, detail]: [Node<'vec3'>, Node<'float'>, Node<'vec3'>, Node<'vec3'>, Node<'float'>, Node<'float'>]) => {
  const wavePhase = direction.zxy.mul(1650000).add(vec3(0.85, -0.62, 1.05).mul(time))
  const waveMask = smoothstep(0.3, 1.3, length(fwidth(wavePhase))).oneMinus()
  const waves = sin(wavePhase).mul(detail.mul(0.045).mul(waveMask))
  const normal = normalize(direction.add(waves))
  const depth = max(0, elevation.negate())
  const transmitted = mix(vec3(0.065, 0.42, 0.36), vec3(0.006, 0.045, 0.124), exp(depth.mul(-0.006)).oneMinus())
  const reflectedRay = reflect(viewDirection.negate(), normal)
  const fresnel = mix(0.035, 1, pow(clamp(dot(normal, viewDirection), 0, 1).oneMinus(), 3))
  const glint = pow(max(0, dot(reflectedRay, lightDirection)), mix(42, 120, detail))
  const reflected = vec3(0.17, 0.32, 0.45).add(vec3(1.9, 1.4, 0.82).mul(glint))
  const color = mix(transmitted, reflected, fresnel)
  const foam = smoothstep(0.1, 2.8, depth).oneMinus().mul(detail)
  const wave = sin(wavePhase.x)
  return mix(color, vec3(0.62, 0.79, 0.75), foam.mul(waveMask.mul(wave).mul(wave).mul(0.34).add(0.14)))
})
