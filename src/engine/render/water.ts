/**
 * @file water.ts
 * @description One water surface with waves and shoreline foam (CITY-RENDER-R002.4).
 * A water chunk is a flat `CHUNK_SIZE` plane with a `waterDepth` vertex
 * attribute (sea level minus the terrain height at that vertex, clamped at
 * 0 — land vertices carry 0) and a shared `MeshStandardNodeMaterial` — the
 * one node material of the spec — that:
 *
 * - displaces each vertex by the same four Gerstner components as the CPU
 *   `waveHeight` (`src/engine/core/waves.ts`) on the GPU;
 * - blends the water colour from shallow `#3fa7b5` to deep `#0d3b52` by
 *   depth from the terrain height, over 0 to 30 m;
 * - shows shoreline foam where depth is under 1.5 m, at
 *   `smoothstep(1.5, 0, depth)` times an animated noise;
 * - reflects the sky environment map only — the standard node material picks
 *   up `scene.environment` and nothing else; no planar or screen-space
 *   reflection exists.
 *
 * Honest state, documented:
 * - The module is written, typechecked and constructed under jsdom. It is NOT
 *   GPU-verified in this environment: the row's acceptance test is a browser-
 *   runner GPU readback (a 64 x 64 patch read back at 16 points), which needs
 *   the browser runner and is not runnable here. The pure helpers below
 *   (`foamFactor`, `waterColorForDepth`) are the CPU mirror of the shader
 *   formulas and are unit-tested; the material is constructed under jsdom
 *   but never rendered here.
 * - `loadChunk` / `updateChunks` wiring is R012.5's job; this file builds the
 *   mesh and the material only. `waterFor()` takes the one shared material
 *   from the caller — the loadChunk wiring passes one per surface so all
 *   chunks share it — and builds a standalone one only when the caller does
 *   not pass one (for tests).
 * - The geometry is per chunk; no geometry pooling exists yet (R012.5 owns
 *   the chunk lifecycle).
 *
 * Determinism notes: the CPU mirrors (`foamFactor`, `waterColorForDepth`)
 * and the `waterDepth` attribute derive from the heights the caller gives.
 * The shader's trig is native
 * GLSL (the spec's 0.02 m CPU-GPU bound covers the expected deviation from
 * the CPU kernels). The displaced height uses native GLSL sin, reduced by
 * the material's own phase arithmetic.
 */

import * as THREE from 'three'
import { MeshStandardNodeMaterial } from 'three/webgpu'
import type { Node } from 'three/webgpu'
import {
  Fn,
  positionLocal,
  positionWorld,
  time,
  sin,
  vec3,
  smoothstep,
  hash,
  mix,
  clamp,
  div,
  float,
  attribute,
  varying,
  mul,
  add,
  sub,
} from 'three/tsl'
import { WAVES } from '../../engine/core/waves'

/** The side of one water chunk in metres. */
export const CHUNK_SIZE = 256
/** The heights along one chunk edge, 4 m apart. */
export const SAMPLES_PER_EDGE = 65
/** The water surface height in metres. */
export const SEA_LEVEL = 0

// ---------------------------------------------------------------------------
// Pure helpers — the CPU mirror of the shader's formulas (unit-tested)
// ---------------------------------------------------------------------------

/** Shallow colour #3fa7b5 (normalized). */
export const SHALLOW_WATER_COLOR = { r: 0x3f / 255, g: 0xa7 / 255, b: 0xb5 / 255 } as const
/** Deep colour #0d3b52 (normalized). */
export const DEEP_WATER_COLOR = { r: 0x0d / 255, g: 0x3b / 255, b: 0x52 / 255 } as const
/** Depth at which the water is fully deep (metres). */
export const MAX_DEPTH_M = 30
/** Depth below which foam shows (metres). */
export const FOAM_DEPTH_M = 1.5
/** Foam colour — a bright white, blended in by the foam factor. */
export const FOAM_COLOR = { r: 1, g: 1, b: 1 } as const

/**
 * The CPU mirror of the shader's foam smoothstep:
 * `smoothstep(1.5, 0, depth)` clamped — 0 at 1.5 m and beyond, 1.0 at 0 m.
 */
export function foamFactor(depth: number): number {
  const t = (FOAM_DEPTH_M - depth) / FOAM_DEPTH_M
  if (t <= 0) return 0
  if (t >= 1) return 1
  return t * t * (3 - 2 * t)
}

/**
 * The CPU mirror of the shader's colour blend: shallow #3fa7b5 at 0 m, deep
 * #0d3b52 at 30 m, lerped across. Returns normalized [0, 1] RGB.
 */
export function waterColorForDepth(depth: number): { r: number; g: number; b: number } {
  const t = depth <= 0 ? 0 : depth >= MAX_DEPTH_M ? 1 : depth / MAX_DEPTH_M
  const lerp = (a: number, b: number) => a + (b - a) * t
  return {
    r: lerp(SHALLOW_WATER_COLOR.r, DEEP_WATER_COLOR.r),
    g: lerp(SHALLOW_WATER_COLOR.g, DEEP_WATER_COLOR.g),
    b: lerp(SHALLOW_WATER_COLOR.b, DEEP_WATER_COLOR.b),
  }
}

// ---------------------------------------------------------------------------
// The node material
// ---------------------------------------------------------------------------

const PI = 3.141592653589793
const TWO_PI = 2 * PI

/**
 * The one node material of the water surface. Vertex displacement evaluates
 * the four Gerstner components on the GPU; the fragment node blends the
 * depth-blended colour with shoreline foam. The material is shared across
 * chunks (built by the caller) so the whole surface is one program.
 *
 * @param calm - Whether the surface is calm (lakes/rivers): amplitudes × 0.1.
 */
export function createWaterMaterial(options: { calm?: boolean } = {}): MeshStandardNodeMaterial {
  const calm = options.calm ?? false
  const scale = calm ? 0.1 : 1

  // --- Vertex displacement: the same four components as waveHeight ---
  let displaced: Node<'float'> = float(0)
  for (const c of WAVES) {
    const k = TWO_PI / c.wavelengthM
    const omega = c.speedMps * k
    const dirRad = (c.dirDeg * PI) / 180
    const dirX = Math.cos(dirRad)
    const dirZ = Math.sin(dirRad)
    const amp = c.amplitudeM * scale
    // phase = k * (dirX * x + dirZ * z) - omega * t
    const horizontal = add(mul(dirX, positionWorld.x), mul(dirZ, positionWorld.z))
    const phase = sub(mul(k, horizontal), mul(omega, time))
    displaced = displaced.add(mul(amp, sin(phase)))
  }

  // The fragment-side depth attribute, read as a varying.
  const depthVarying = varying(attribute('waterDepth', 'float'))

  const material = new MeshStandardNodeMaterial({
    roughness: 0.35,
    metalness: 0,
  })

  material.positionNode = positionLocal.add(vec3(0, displaced, 0))

  material.colorNode = Fn(() => {
    // Depth bytes (a varying interpolated across the patch).
    const depth = float(depthVarying)
    // Shallow -> deep over 0..30 m.
    const t = clamp(div(depth, float(MAX_DEPTH_M)), 0, 1)
    const shallow = vec3(SHALLOW_WATER_COLOR.r, SHALLOW_WATER_COLOR.g, SHALLOW_WATER_COLOR.b)
    const deep = vec3(DEEP_WATER_COLOR.r, DEEP_WATER_COLOR.g, DEEP_WATER_COLOR.b)
    const water = mix(shallow, deep, t)
    // Foam: smoothstep(1.5, 0, depth) * animated noise.
    const foamSmooth = smoothstep(float(FOAM_DEPTH_M), 0.0, depth)
    const noiseSeed = add(mul(positionWorld.x, 1.7), mul(positionWorld.z, 1.13)).add(mul(time, 0.4))
    const noise = hash(noiseSeed)
    const foam = mul(foamSmooth, noise)
    const foamColor = vec3(1, 1, 1)
    return mix(water, foamColor, foam)
  })()

  return material
}

// ---------------------------------------------------------------------------
// The mesh
// ---------------------------------------------------------------------------

export interface WaterHandle {
  /** The water mesh: a flat plane at the chunk's world centre. */
  mesh: THREE.Mesh
  /** The material the mesh was built with (shared when the caller passes one). */
  material: MeshStandardNodeMaterial
}

export interface WaterForOptions {
  /** The chunk's terrain heights in metres, `SAMPLES_PER_EDGE` squared, row by row along x. */
  heights: ArrayLike<number>
  /** Whether the patch is calm (lakes/rivers): amplitudes scale by 0.1. */
  calm?: boolean
  /** The shared material — one per surface. Built standalone when omitted. */
  material?: MeshStandardNodeMaterial
}

/**
 * The water mesh for one chunk: a flat 256 m plane, 4 m spacing (64 x 64
 * quads, 65 x 65 vertices), with a `waterDepth` attribute per vertex.
 *
 * The mesh is not added to the scene — the caller (loadChunk wiring) owns
 * that. The geometry is per chunk (no pooling yet).
 */
export function waterFor(
  chunk: { cx: number; cz: number },
  options: WaterForOptions,
): WaterHandle {
  if (!Number.isInteger(chunk.cx) || !Number.isInteger(chunk.cz)) {
    throw new TypeError(`waterFor: chunk indices must be integers, got (${chunk.cx}, ${chunk.cz})`)
  }
  if (options.heights.length !== SAMPLES_PER_EDGE * SAMPLES_PER_EDGE) {
    throw new TypeError(`waterFor: expected ${SAMPLES_PER_EDGE * SAMPLES_PER_EDGE} heights, got ${options.heights.length}`)
  }

  const segments = 64
  const geometry = new THREE.PlaneGeometry(CHUNK_SIZE, CHUNK_SIZE, segments, segments).rotateX(-Math.PI / 2)
  const position = geometry.attributes.position as THREE.BufferAttribute

  const { heights } = options

  // The heightfield is row-major: row iz = z (cz * 256 + iz * 4), col ix = x.
  const depth = new Float32Array(position.count)
  for (let v = 0; v < position.count; v++) {
    const lx = position.getX(v)
    const lz = position.getZ(v)
    const offsetX = lx + CHUNK_SIZE / 2
    const offsetZ = lz + CHUNK_SIZE / 2
    const ix = Math.min(SAMPLES_PER_EDGE - 1, Math.max(0, Math.round(offsetX / 4)))
    const iz = Math.min(SAMPLES_PER_EDGE - 1, Math.max(0, Math.round(offsetZ / 4)))
    const height = heights[iz * SAMPLES_PER_EDGE + ix]
    depth[v] = Math.max(0, SEA_LEVEL - height)
  }
  geometry.setAttribute('waterDepth', new THREE.BufferAttribute(depth, 1))

  const material = options.material ?? createWaterMaterial({ calm: options.calm ?? false })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set((chunk.cx + 0.5) * CHUNK_SIZE, 0, (chunk.cz + 0.5) * CHUNK_SIZE)
  mesh.name = `water-chunk:${chunk.cx},${chunk.cz}`
  mesh.frustumCulled = true

  return { mesh, material }
}
