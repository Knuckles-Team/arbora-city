/** A small built-kit tree for the kit packing and fetching suites. */
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

export const KIT_FIXTURE_FILES = ['assets.lock.json', 'building/building.fixture.glb', 'catalog.json', 'characters/npc-a.glb']

/** A small tree as the kit build and its validation leave it: a lock that lists every kit file, and one report it omits. */
export function writeKitFixture(dir: string): void {
  const files: Record<string, string> = {
    'catalog.json': '{"families":[]}\n',
    'building/building.fixture.glb': 'glTF-fixture-bytes',
    'characters/npc-a.glb': 'npc-a-bytes',
  }
  const lock: { file: string; sha256: string; bytes: number }[] = []
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
    lock.push({ file: path, sha256: createHash('sha256').update(text).digest('hex'), bytes: Buffer.byteLength(text) })
  }
  writeFileSync(join(dir, 'assets.lock.json'), `${JSON.stringify(lock, null, 2)}\n`)
  writeFileSync(join(dir, 'validation.json'), '{}\n')
}
