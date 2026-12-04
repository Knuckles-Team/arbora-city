import type { ChildProcess } from 'node:child_process'
import type { KitBuildMachine } from '../kit/buildMachine.mjs'
export interface MaterialEntry {
  id: string
  ptex: string
  materialClass: string
  sizePx: number
  maps: string[]
}
export const MAPS: string[]
export function loadMaterials(root?: string): MaterialEntry[]
export function textureMiB(materials: MaterialEntry[]): number
export function materialMakerBinary(root?: string): Promise<string>
export function mapFiles(dir: string): Record<string, string>
export interface RunOptions {
  launch?: (cmd: string, args: string[], env: NodeJS.ProcessEnv) => Pick<ChildProcess, 'pid' | 'on'>
  timeoutMs?: number
  settleMs?: number
  sizePx?: number
}
export function runExport(bin: string, ptex: string, outDir: string, opts?: RunOptions): Promise<Record<string, string>>
export function bakeMaterials(opts: { root?: string; out: string; machine?: KitBuildMachine; bin?: string; runOptions?: RunOptions; ids?: string[] }): Promise<Record<string, Record<string, string>>>
