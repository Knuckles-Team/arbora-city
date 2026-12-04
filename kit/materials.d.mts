import type { Document } from '@gltf-transform/core'
export const TOKTX_ARGS: Record<'albedo' | 'normal' | 'orm', string[]>
export interface Toktx {
  bin: string
  lib?: string
}
export function toktxBinary(root?: string): Promise<Toktx>
export function encodeMap(tool: Toktx, map: 'albedo' | 'normal' | 'orm', pngPath: string, outPath: string): Buffer
export interface MapsLockEntry {
  id: string
  map: string
  sha256: string
  width: number
  height: number
  ktx2Sha256: string
}
export function encodeMaterials(tool: Toktx, out: string, baked: Record<string, Record<string, string>>): MapsLockEntry[]
export function readMaps(out: string, id: string): Record<'albedo' | 'normal' | 'orm', Buffer>
export function attachMaps(doc: Document, maps: Record<'albedo' | 'normal' | 'orm', Uint8Array>): Document
