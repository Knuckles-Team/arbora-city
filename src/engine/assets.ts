// Startup-verified pinned asset bytes, shared between the verifier and the renderer.

const verified = new Map<string, ArrayBuffer>();

export function pinBytes(path: string, buf: ArrayBuffer): void {
  verified.set(path, buf);
}

export function pinnedBytes(path: string): ArrayBuffer | null {
  return verified.get(path) ?? null;
}

export function verifiedPaths(): string[] {
  return [...verified.keys()];
}
