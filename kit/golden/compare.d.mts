export const sha256Hex: (buf: Uint8Array) => string
export function differingFraction(a: Uint8Array, b: Uint8Array, threshold: number): number
export interface Judged {
  key: string
  status: 'match' | 'approved' | 'new' | 'changed'
  fraction: number
  sha256: string
}
export function judgeRender(args: {
  family: string
  camera: string
  png: Uint8Array
  reference?: { sha256: string; png: Uint8Array }
  approved: { family: string; camera: string; sha256: string }[]
  compare: { pixelThreshold: number; maxDifferingFraction: number }
}): Judged
export function changedMessage(r: Judged): string
