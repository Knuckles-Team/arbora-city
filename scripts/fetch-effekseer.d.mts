export function fetchEffekseer(options?: {
  out?: string
  lockPath?: string
  fetchImpl?: typeof fetch
}): Promise<{ files: Record<string, string> }>
