import type { LodStyle } from './lod.mjs'
export interface MeshletStyle {
  meshlets: { minTriangles: number; maxVertices: number; maxTriangles: number; coneWeight: number }
}
export interface MeshletEntry {
  file: string
  sha256: string
  bytes: number
  count: number
}
export function buildMeshlets(
  glb: Uint8Array,
  family: { id: string; category: string },
  style: MeshletStyle & Partial<LodStyle>,
  outDir: string,
): Promise<MeshletEntry | null>
