import type { KitBuildMachine } from './buildMachine.mjs'
export interface EffectEntry {
  id: string
  file: string
  textures: string[]
  maxParticles: number
  maxDrawCalls: number
  durationFrames: number
  loop: boolean
}
export interface VfxLockEntry {
  id: string
  file: string
  sha256: string
  bytes: number
}
export const CAPS: { maxParticles: number; maxDrawCalls: number; texturePx: number; totalBytes: number }
export function loadEffects(root: string, catalogPath?: string): EffectEntry[]
export function pngSize(buf: Buffer): { width: number; height: number } | null
export function packEffects(root: string, out: string, machine?: KitBuildMachine, effects?: EffectEntry[]): VfxLockEntry[]
export function checkMeasured(effect: EffectEntry, measure: 'particles' | 'drawCalls', value: number): void
