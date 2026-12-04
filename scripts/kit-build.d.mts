export { ROOT, cacheDir, sha256Of, fetchPinned } from './kit-tools.mjs'
export function blenderBinary(override?: string): Promise<string>
export function glbFiles(dir: string, base?: string): string[]
export function exportFamilies(blender: string, out: string, families: string): { id: string; category: string; file: string; material?: string | null }[]
export function runKitBuild(opts: { out: string; families?: string; blender?: string; style?: unknown }): Promise<{ state: string; families: Record<string, { category: string; file: string; steps: string[]; lod?: unknown; meshlets?: unknown }>; steps: string[]; failure?: unknown }>
