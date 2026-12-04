export const ROOT: string
export function cacheDir(): string
export function sha256Of(buf: Uint8Array): string
export function fetchPinned(lock: { url: string; sha256: string }, name: string, fetchImpl?: typeof fetch): Promise<string>
export function blenderBinary(override?: string): Promise<string>
export function glbFiles(dir: string, base?: string): string[]
export function exportFamilies(blender: string, out: string, families: string): { id: string; category: string; file: string }[]
export function runKitBuild(opts: { out: string; families?: string; blender?: string; style?: unknown }): Promise<{ state: string; families: Record<string, { category: string; file: string; steps: string[]; lod?: unknown; meshlets?: unknown }>; steps: string[]; failure?: unknown }>
