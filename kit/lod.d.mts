import type { KitBuildMachine } from './buildMachine.mjs'
export class KitError extends Error {
  code: string
  detail: Record<string, unknown>
}
export interface LodStyle {
  budgets: Record<string, readonly number[]>
  lodDistancesM: Record<string, readonly number[]>
  lod: { startError: number; errorStep: number; maxError: number; lockBorder: boolean }
}
export interface LodReportEntry {
  level: number
  triangles: number
  budget: number
  error: number
  /** The simplifier could not take this level below the one before it within `maxError`. */
  floor?: true
}
export function buildLods(
  glb: Uint8Array,
  family: { id: string; category: string },
  style: LodStyle,
  machine?: KitBuildMachine,
): Promise<{ glb: Uint8Array; report: LodReportEntry[] }>
export function lod0Info(glb: Uint8Array, familyId: string): Promise<{ bounds: number[][]; triangles: number[] }>
