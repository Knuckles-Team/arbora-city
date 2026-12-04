export interface MaterialMapsManifest {
  version: 1
  release: string | null
  maps: { id: string; map: string; file: string; url: string; sha256: string; bytes: number }[]
}
export function bakeAndPin(opts: { root?: string; release: string; work?: string; bake?: (o: never) => Promise<Record<string, Record<string, string>>>; gpu?: () => void }): Promise<MaterialMapsManifest>
export function bakeArgs(argv: string[]): { release?: string; 'no-upload': boolean }
