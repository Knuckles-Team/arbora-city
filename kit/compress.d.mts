export function compressGlb(glb: Uint8Array, opts?: { keepVertexOrder?: boolean; maps?: Record<'albedo' | 'normal' | 'orm', Uint8Array> | null }): Promise<Uint8Array>
