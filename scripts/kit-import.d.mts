import type { KitBuildMachine } from '../kit/buildMachine.mjs'
/** spec: CITY-KIT-R029 -- one catalogue row per imported asset: the lock records it the way it records an imported source. */
export interface ImportedRow {
  file: string
  licence: string
  source: string
}
/** spec: CITY-KIT-R029 -- one committed manifest entry: the author, the source, the licence and the digest. */
export interface Cc0Asset {
  id: string
  kind: string
  author: string
  source: string
  url: string
  file: string
  sha256: string
  bytes: number
  licence: string
}
export function fetchImportedAssets(opts: {
  root?: string
  out: string
  machine?: KitBuildMachine
  fetchImpl?: (url: string) => Promise<{ ok: boolean; arrayBuffer(): Promise<ArrayBuffer> }>
  manifestPath?: string
}): Promise<ImportedRow[]>
