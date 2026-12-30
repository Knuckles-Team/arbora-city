import type { ChildProcess } from 'node:child_process'
import type { KitBuildMachine } from '../kit/buildMachine.mjs'
export interface MaterialEntry {
  id: string
  ptex: string
  materialClass: string
  sizePx: number
  maps: string[]
  viewClass?: string
}
/** spec: CITY-KIT-R026.1 -- a grown entry: one recipe source, one view class. */
export interface RecipeMaterialEntry {
  id: string
  recipe: string
  viewClass: string
  groundClass?: string
}
export type CatalogEntry = MaterialEntry | RecipeMaterialEntry
export const MAPS: string[]
export function readMaterialCatalog(root?: string): CatalogEntry[]
export function loadMaterials(root?: string): MaterialEntry[]
export function textureMiB(materials: MaterialEntry[]): number
export function materialMakerBinary(root?: string): Promise<string>
export function mapFiles(dir: string): Record<string, string>
export interface RunOptions {
  launch?: (cmd: string, args: string[], env: NodeJS.ProcessEnv) => Pick<ChildProcess, 'pid' | 'on'>
  timeoutMs?: number
  settleMs?: number
  sizePx?: number
  software?: boolean
}
export function runExport(bin: string, ptex: string, outDir: string, opts?: RunOptions): Promise<Record<string, string>>
export function bakeMaterials(opts: { root?: string; out: string; machine?: KitBuildMachine; bin?: string; runOptions?: RunOptions; ids?: string[] }): Promise<Record<string, Record<string, string>>>
export function fetchMaterialMaps(opts: {
  root?: string
  out: string
  machine?: KitBuildMachine
  ids?: string[]
  sizePx?: number
  fetchImpl?: (url: string) => Promise<{ ok: boolean; arrayBuffer(): Promise<ArrayBuffer> }>
  manifestPath?: string
}): Promise<Record<string, Record<string, string>>>
export function assertGpuRenderer(env?: NodeJS.ProcessEnv, hasRenderNode?: () => boolean): void
