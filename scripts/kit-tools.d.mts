export const ROOT: string
export function cacheDir(): string
export function sha256Of(buf: Uint8Array): string
export function fetchPinned(lock: { url: string; sha256: string }, name: string, fetchImpl?: typeof fetch): Promise<string>
