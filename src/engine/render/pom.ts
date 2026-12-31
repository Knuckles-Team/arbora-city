/**
 * @file pom.ts
 * @description CITY-KIT-R030.1: parallax occlusion relief. The fragment pass marches the height field along the
 * view direction and offsets the sample at the first height crossing, reading the normal and the ambient
 * occlusion from the height, so a flat quad shows depth that moves with the view. The march takes up to
 * POM_MAX_STEPS steps and the offset is clamped to the relief depth.
 */
// spec: CITY-KIT-R030.1
// spec: CITY-KIT-R030.3
// spec: CITY-KIT-R030.4
import { type Texture } from 'three'
import { type Node } from 'three/webgpu'
import { cross, dFdx, dFdy, dot, float, length, max, min, mix, mul, normalView, normalize, oneMinus, positionView, sqrt, step, sub, texture, uv, vec2, vec3 } from 'three/tsl'
import type { TierName } from '../core/render3d/tiers'

/** The march takes at most this many steps (CITY-KIT-R030.1). */
export const POM_MAX_STEPS = 16

/**
 * The relief depth of a carved material class (CITY-KIT-R030.3): the slab depth the march offsets within,
 * per class. The smooth classes — plaster, water, glass — are absent from the table and stay flat.
 */
export const RELIEF_DEPTHS: Readonly<Record<string, number>> = {
  rock: 0.15,
  brick: 0.08,
  ground: 0.12,
}

/** The depth of a material class: a carved class carries its own depth, a smooth or unknown class clamps to flat. */
export function reliefDepthFor(materialClass: string): number {
  return RELIEF_DEPTHS[materialClass] ?? 0
}

/**
 * The tier gate (CITY-KIT-R030.3): the low tier lowers the relief to half its depth and the
 * reduced-motion setting drops it to flat. The pipeline tier is the gate's input.
 */
export function reliefDepthForTier(materialClass: string, tier: TierName, reducedMotion: boolean): number {
  if (reducedMotion) return 0
  const depth = reliefDepthFor(materialClass)
  return tier === 'low' ? depth * 0.5 : depth
}

/** The offset of one relief sample: the displacement from the base UV at the first height crossing. */
export interface ReliefSample {
  /** The offset along u, clamped to the relief depth. */
  du: number
  /** The offset along v, clamped to the relief depth. */
  dv: number
}

/** Clamp an offset to the relief depth so a grazing angle cannot smear it past the slab (CITY-KIT-R030.1). */
function clampToDepth(du: number, dv: number, depth: number): { du: number; dv: number } {
  const len = Math.hypot(du, dv)
  if (len <= depth || len === 0) return { du, dv }
  const s = depth / len
  return { du: du * s, dv: dv * s }
}

/**
 * March the height field along the view direction and return the offset of the sample at the first height
 * crossing. `view` is the fragment's tangent-space view direction; `heightAt` returns the height in `[0, 1]`
 * with 1 at the top surface. The offset is clamped to the relief depth. Pure and deterministic: the same view
 * and the same height give the same offset, and the march never exceeds `POM_MAX_STEPS` steps.
 */
export function reliefMarch(
  view: { x: number; y: number },
  heightAt: (u: number, v: number) => number,
  depth: number,
  steps: number = POM_MAX_STEPS,
): ReliefSample {
  const count = Math.min(Math.max(Math.trunc(steps), 1), POM_MAX_STEPS)
  // Step 0 is the surface itself: a flat top crosses there with offset zero, and a field below the slab
  // never crosses, so the offset stays zero and the surface stays flat.
  for (let i = 0; i < count; i++) {
    const layer = i / count
    const u = view.x * layer * depth
    const v = view.y * layer * depth
    // the signed distance below the top surface at this layer; the first non-negative step is the crossing
    const dist = heightAt(u, v) - (1 - layer)
    if (dist >= 0) {
      const clamped = clampToDepth(u, v, depth)
      return { du: clamped.du, dv: clamped.dv }
    }
  }
  return { du: 0, dv: 0 }
}

/** The base UV of the fragment, as a node. */
function baseUv(): Node<'vec2'> {
  return uv() as unknown as Node<'vec2'>
}

/**
 * The parallax offset UV of the fragment pass: an unrolled march of the height field along the tangent-space
 * view direction, the displacement from the base UV at the first crossing, clamped to the relief depth. It
 * mirrors `reliefMarch` on the GPU. `view` is the tangent-space view direction as a vec2 node.
 */
export function reliefOffsetUv(height: Texture, view: Node<'vec2'>, depth: number, steps: number = POM_MAX_STEPS): Node<'vec2'> {
  const base = baseUv()
  const count = Math.min(Math.max(Math.trunc(steps), 1), POM_MAX_STEPS)
  let offset = vec2(0, 0) as unknown as Node<'vec2'>
  let found = float(0) as unknown as Node<'float'>
  for (let i = 0; i < count; i++) {
    const layer = float(i / count) as unknown as Node<'float'>
    const cand = base.add(view.mul(layer).mul(float(depth))) as unknown as Node<'vec2'>
    const dist = sub(texture(height, cand).x, float(1).sub(layer)) as unknown as Node<'float'>
    const crossed = step(float(0), dist) as unknown as Node<'float'>
    const first = mul(crossed, oneMinus(found)) as unknown as Node<'float'>
    offset = mix(offset, sub(cand, base), first) as unknown as Node<'vec2'>
    found = found.add(first) as unknown as Node<'float'>
  }
  // clamp the offset magnitude to the relief depth
  const scale = min(float(1), float(depth).div(max(length(offset), float(1e-6)))) as unknown as Node<'float'>
  return offset.mul(scale) as unknown as Node<'vec2'>
}

/**
 * The normal derived from the height field: the tangent-space normal of the height surface at the offset UV,
 * from the height gradients scaled by `strength`. It replaces the flat normal so the relief catches the light
 * as carved (CITY-KIT-R030.1).
 */
export function reliefNormalFromHeight(height: Texture, offsetUv: Node<'vec2'>, base: Node<'vec2'>, strength: number, eps = 1e-3): Node<'vec3'> {
  const at = (du: number, dv: number) => base.add(offsetUv).add(vec2(du, dv)) as unknown as Node<'vec2'>
  const dhdu = texture(height, at(eps, 0)).x.sub(texture(height, at(-eps, 0)).x) as unknown as Node<'float'>
  const dhdv = texture(height, at(0, eps)).x.sub(texture(height, at(0, -eps)).x) as unknown as Node<'float'>
  const n = vec3(dhdu.mul(-strength), dhdv.mul(-strength), float(1)) as unknown as Node<'vec3'>
  return normalize(n) as unknown as Node<'vec3'>
}

/**
 * The ambient occlusion derived from the height field: where the height falls below its neighbourhood the
 * relief is more occluded, so it reads as carved rather than pasted (CITY-KIT-R030.1).
 */
export function reliefAoFromHeight(height: Texture, offsetUv: Node<'vec2'>, base: Node<'vec2'>, eps = 1e-2): Node<'float'> {
  const at = (du: number, dv: number) => base.add(offsetUv).add(vec2(du, dv)) as unknown as Node<'vec2'>
  const center = texture(height, at(0, 0)).x as unknown as Node<'float'>
  const neighbourhood = max(
    max(texture(height, at(eps, 0)).x, texture(height, at(-eps, 0)).x),
    max(texture(height, at(0, eps)).x, texture(height, at(0, -eps)).x),
  ) as unknown as Node<'float'>
  // the horizon above the centre occludes it; a flat field stays fully lit
  const occlusion = max(sub(neighbourhood, center), float(0)) as unknown as Node<'float'>
  return min(float(1), oneMinus(occlusion.mul(float(2)))) as unknown as Node<'float'>
}

/**
 * The tangent-space view direction of the fragment (CITY-KIT-R030.4): the direction from the fragment to
 * the camera, expressed in the tangent basis built from the screen-space derivatives of the view position
 * and the UV — the frame a normal map reads without a baked tangent attribute.
 */
export function tangentViewDirection(): Node<'vec3'> {
  const n = normalView as unknown as Node<'vec3'>
  const pos = positionView as unknown as Node<'vec3'>
  const u = uv() as unknown as Node<'vec2'>
  const dpdx = dFdx(pos) as unknown as Node<'vec3'>
  const dpdy = dFdy(pos) as unknown as Node<'vec3'>
  const duvdx = dFdx(u) as unknown as Node<'vec2'>
  const duvdy = dFdy(u) as unknown as Node<'vec2'>
  // the tangent frame from the derivatives, as a normal map reads it without a baked tangent
  const dp2perp = cross(dpdy, n) as unknown as Node<'vec3'>
  const dp1perp = cross(n, dpdx) as unknown as Node<'vec3'>
  const t = dp2perp.mul(duvdx.x).add(dp1perp.mul(duvdy.x)) as unknown as Node<'vec3'>
  const b = dp2perp.mul(duvdx.y).add(dp1perp.mul(duvdy.y)) as unknown as Node<'vec3'>
  const invmax = float(1).div(sqrt(max(dot(t, t), dot(b, b)))) as unknown as Node<'float'>
  // the direction from the fragment to the camera in view space
  const viewDir = pos.mul(-1).normalize() as unknown as Node<'vec3'>
  return vec3(dot(viewDir, t).mul(invmax), dot(viewDir, b).mul(invmax), dot(viewDir, n)) as unknown as Node<'vec3'>
}

/** The assembled relief fragment pass of a catalog material (CITY-KIT-R030.4). */
export interface ReliefFragment {
  /** The UV the albedo reads at: the base UV plus the offset of the march. */
  colorUv: Node<'vec2'>
  /** The tangent-space normal derived from the height. */
  normal: Node<'vec3'>
  /** The ambient occlusion derived from the height. */
  ao: Node<'float'>
}

/**
 * The relief branch of a catalog material (CITY-KIT-R030.4): the march offset at the first height
 * crossing, the albedo UV it offsets and the normal and the occlusion read from the height. The
 * material stack draws it through the standard path — no new draw path.
 */
export function reliefBranch(height: Texture, depth: number): ReliefFragment {
  const base = baseUv()
  const view = tangentViewDirection()
  const offsetUv = reliefOffsetUv(height, vec2(view.x, view.y), depth)
  return {
    colorUv: base.add(offsetUv) as unknown as Node<'vec2'>,
    normal: reliefNormalFromHeight(height, offsetUv, base, 1),
    ao: reliefAoFromHeight(height, offsetUv, base),
  }
}