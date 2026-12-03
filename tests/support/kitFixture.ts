/** A small built-kit tree for the kit packing and fetching suites. */
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

export const KIT_FIXTURE_FILES = ['assets.lock.json', 'characters/npc-a.glb', 'kit/building.fixture.glb', 'kit/catalog.json']

/** A small built-kit fixture with a lock that matches its files. */
export function writeKitFixture(dir: string): void {
  const files: Record<string, string> = {
    'kit/catalog.json': '{"version":1,"entries":[]}\n',
    'kit/building.fixture.glb': 'glTF-fixture-bytes',
    'characters/npc-a.glb': 'npc-a-bytes',
  }
  const lock: Record<string, { sha256: string; bytes: number }> = {}
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
    lock[path] = { sha256: createHash('sha256').update(text).digest('hex'), bytes: Buffer.byteLength(text) }
  }
  writeFileSync(join(dir, 'assets.lock.json'), `${JSON.stringify({ files: lock }, null, 2)}\n`)
}
