export interface GrownMaterial {
  id: string
  generator: string
  sizePx: number
  sizeM: number
  digest: string
  dir: string
  files: Record<'albedo' | 'normal' | 'orm', string>
  digests: Record<'albedo' | 'normal' | 'orm', string>
}
export function growRecipes(materialsDir?: string): string[]
export function growMaterials(opts?: {
  root?: string
  out?: string
  sizePx?: number
  recipes?: string[]
  manifestPath?: string
}): Record<string, GrownMaterial>