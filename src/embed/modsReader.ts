/**
 * @file modsReader.ts
 * @description The dev page's mod reader (CITY-PACKAGE-R007.5): the dev server serves the
 * fixture mods under `/mods`; `prepareDevMods` fetches them, measures every declared file
 * with WebCrypto and returns the synchronous reader and rows reader the mount injects.
 * The engine never fetches (CITY-PACKAGE-R007.2): this is the host side of the loader seam.
 */
// spec: CITY-PACKAGE-R007.5
import type { ModDirectoryReader } from '../engine/mods/load'
import type { RowsReader } from '../engine/mods/tables'
import type { ModFileFact } from '../engine/mods/validate'

/** The lower-case hex SHA-256 of one fetched file. */
async function sha256Hex(bytes: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function fetchText(url: string): Promise<Response> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`dev mods fetch failed: ${url} (${res.status})`)
  return res
}

/** What the mount injects: the reader and the rows reader, both served from the prefetched files. */
export interface DevMods {
  reader: ModDirectoryReader
  rows: RowsReader
}

/**
 * Fetch the mods the dev server serves under `prefix`, in the order `index.json` lists them.
 * Every declared file is measured (size and SHA-256) so the validator's digest check sees the
 * measured facts; each mod's `data/<table>.json` feeds the rows reader, so the merge sees the
 * mod's rows. A missing file throws: a broken fixture is a dev-time bug, never a silent empty
 * mod list.
 */
export async function prepareDevMods(prefix = '/mods'): Promise<DevMods> {
  const dirs = (await (await fetchText(`${prefix}/index.json`)).json()) as string[]
  const manifests = new Map<string, unknown>()
  const facts = new Map<string, readonly ModFileFact[]>()
  const texts = new Map<string, string>()
  const dirById = new Map<string, string>()
  for (const dir of dirs) {
    const base = `${prefix}/${dir}`
    const manifest = (await (await fetchText(`${base}/mod.json`)).json()) as unknown
    manifests.set(dir, manifest)
    const id = (manifest as { id?: unknown } | null)?.id
    if (typeof id === 'string') dirById.set(id, dir)
    const files = (manifest as { files?: { path?: unknown }[] } | null)?.files ?? []
    const measured: ModFileFact[] = []
    for (const file of files) {
      if (typeof file.path !== 'string') continue
      const bytes = await (await fetchText(`${base}/${file.path}`)).arrayBuffer()
      measured.push({ path: file.path, size: bytes.byteLength, sha256: await sha256Hex(bytes) })
      texts.set(`${dir}\u0000${file.path}`, new TextDecoder().decode(bytes))
    }
    facts.set(dir, measured)
  }

  const reader: ModDirectoryReader = {
    listModDirs: () => [...dirs],
    readManifest: (path) => {
      const manifest = manifests.get(path)
      if (manifest === undefined) throw new Error(`mod manifest missing: ${path}`)
      return manifest
    },
    readFacts: (path) => facts.get(path) ?? [],
  }
  const rows: RowsReader = (modId, table) => {
    const dir = dirById.get(modId)
    if (dir === undefined) return null
    const text = texts.get(`${dir}\u0000data/${table}.json`)
    return text === undefined ? null : (JSON.parse(text) as Record<string, Record<string, unknown>>)
  }
  return { reader, rows }
}
