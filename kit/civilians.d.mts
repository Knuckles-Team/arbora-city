export interface CivilianVariant {
  id: string
  skin: string
  shirt: string
  pants: string
  hair: string
  build: 'slim' | 'average' | 'broad'
  attire: 'trousers' | 'shorts' | 'skirt' | 'coat'
}
export function buildCivilianGlb(variant: CivilianVariant, palette: Record<string, string>, provenance: Record<string, unknown>): Promise<Uint8Array>
export function paletteOf(style: { palette: { id: string; srgb: string }[] }): Record<string, string>
export function buildCivilians(out: string, options?: { roster?: string; style?: unknown }): Promise<{ file: string; licence: string; source: string }[]>
