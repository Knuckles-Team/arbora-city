// spec: CITY-PACKAGE-R007.1
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { describe, it, expect } from 'vitest'
import {
  validateMod,
  MAX_MOD_SIZE_BYTES,
  type FactsReader,
  type ModFileFact,
} from '../../../src/engine/mods/validate'

const PKG_VERSION = '0.1.2'

/** Compute a fact for one real file (test side; the engine never reads files). */
function factFor(absPath: string, declaredPath: string): ModFileFact {
  return {
    path: declaredPath,
    size: statSync(absPath).size,
    sha256: createHash('sha256').update(readFileSync(absPath)).digest('hex'),
  }
}

interface Fixture {
  manifest: Record<string, unknown>
  facts: ModFileFact[]
  /** Paths the injected reader saw requested. */
  requested: string[]
}

function makeMod(files: Record<string, string | Buffer>, manifestOverrides: Record<string, unknown> = {}): Fixture {
  const dir = mkdtempSync(join(tmpdir(), 'mod-test-'))
  const manifest: Record<string, unknown> = {
    id: 'test-mod',
    version: '1.0.0',
    engine: { min: '0.0.1', max: '0.2.0' },
    dependencies: [],
    files: [],
    ...manifestOverrides,
  }
  const facts: ModFileFact[] = []
  for (const [relPath, content] of Object.entries(files)) {
    const abs = join(dir, relPath)
    mkdirSync(join(abs, '..'), { recursive: true })
    writeFileSync(abs, content)
    ;(manifest.files as Array<Record<string, string>>).push({
      path: relPath,
      sha256: createHash('sha256').update(typeof content === 'string' ? content : content).digest('hex'),
    })
    facts.push(factFor(abs, relPath))
  }
  return { manifest, facts, requested: [] }
}

function render(fixture: Fixture, manifestOverrides: Record<string, unknown> = {}) {
  const manifest = { ...fixture.manifest, ...manifestOverrides }
  const reader: FactsReader = (paths) => {
    fixture.requested.push(...paths)
    return fixture.facts.filter((f) => paths.includes(f.path))
  }
  return { manifest, reader }
}

function run(manifest: unknown, reader: FactsReader, packageVersion = PKG_VERSION) {
  return validateMod(manifest, reader, packageVersion)
}

describe('schema_digest_executable_path_size_and_range', () => {
  it('accepts a clean fixture', () => {
    const fixture = makeMod({ 'data/items.json': '{"items":[]}' })
    const { manifest, reader } = render(fixture)
    const result = run(manifest, reader)
    expect(result.valid).toBe(true)
    if (result.valid) {
      expect(result.manifest.id).toBe('test-mod')
      expect(result.manifest.engine).toEqual({ min: '0.0.1', max: '0.2.0' })
      expect(result.manifest.files).toHaveLength(1)
    }
  })

  it('refuses a malformed manifest with MOD_BAD_FORMAT', () => {
    const fixture = makeMod({ 'data/items.json': '[]' }, { id: '' })
    const { manifest, reader } = render(fixture)
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_BAD_FORMAT' })
  })

  it('refuses a missing manifest with MOD_BAD_FORMAT', () => {
    expect(run(null, () => [])).toMatchObject({ valid: false, refusal: 'MOD_BAD_FORMAT' })
  })

  it('refuses a digest mismatch with MOD_BAD_DIGEST', () => {
    const fixture = makeMod({ 'data/items.json': '{"items":[]}' })
    const manifest = { ...fixture.manifest }
    ;(manifest.files as Array<Record<string, unknown>>)[0].sha256 = '0'.repeat(64)
    const { reader } = render(fixture)
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_BAD_DIGEST' })
  })

  it('refuses an executable file with MOD_EXECUTABLE and never consults its facts', () => {
    const fixture = makeMod({ 'data/items.js': 'console.log("never read me")' })
    const { manifest, reader } = render(fixture)
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_EXECUTABLE' })
    expect(fixture.requested).toEqual([])
  })

  it('refuses an executable path even when its facts would work', () => {
    const fixture = makeMod({ 'data/script.mjs': 'x' })
    const { manifest, reader } = render(fixture)
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_EXECUTABLE' })
    expect(fixture.requested).toEqual([])
  })

  it('refuses a path that escapes the mod folder with MOD_PATH_ESCAPE', () => {
    const fixture = makeMod({ 'data/items.json': '[]' })
    const manifest = {
      ...fixture.manifest,
      files: [{ path: '../outside.json', sha256: (fixture.manifest.files as Array<Record<string, string>>)[0].sha256 }],
    }
    const { reader } = render(fixture)
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_PATH_ESCAPE' })
    // the reader is never called for an escaping path
    expect(fixture.requested).toEqual([])
  })

  it('refuses a path that escapes via parent-directory navigation', () => {
    const fixture = makeMod({ 'data/items.json': '[]' })
    const manifest = {
      ...fixture.manifest,
      files: [{ path: 'data/../../outside.json', sha256: (fixture.manifest.files as Array<Record<string, string>>)[0].sha256 }],
    }
    const { reader } = render(fixture)
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_PATH_ESCAPE' })
  })

  it('refuses a path that is absolute with MOD_PATH_ESCAPE', () => {
    const fixture = makeMod({ 'data/items.json': '[]' })
    const manifest = {
      ...fixture.manifest,
      files: [{ path: '/etc/passwd', sha256: (fixture.manifest.files as Array<Record<string, string>>)[0].sha256 }],
    }
    const { reader } = render(fixture)
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_PATH_ESCAPE' })
  })

  it('refuses an oversized file with MOD_TOO_LARGE', () => {
    const fixture = makeMod({ 'data/items.json': '{"items":[]}' })
    const fakeFact = { path: 'data/items.json', size: MAX_MOD_SIZE_BYTES + 1, sha256: fixture.facts[0].sha256 }
    const facts: ModFileFact[] = [fakeFact]
    const manifest = fixture.manifest
    const reader: FactsReader = () => facts
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_TOO_LARGE' })
  })

  it('refuses a package version outside the range with MOD_ENGINE_RANGE', () => {
    const fixture = makeMod({ 'data/items.json': '[]' }, { engine: { min: '0.5.0', max: '1.0.0' } })
    const { manifest, reader } = render(fixture)
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_ENGINE_RANGE' })
  })

  it('refuses a swapped range with MOD_BAD_FORMAT', () => {
    const fixture = makeMod({ 'data/items.json': '[]' }, { engine: { min: '0.9.0', max: '0.1.0' } })
    const { manifest, reader } = render(fixture)
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_BAD_FORMAT' })
  })

  it('refuses a file the loader cannot fact with MOD_BAD_DIGEST', () => {
    const fixture = makeMod({ 'data/items.json': '[]' })
    const { manifest } = render(fixture)
    const reader: FactsReader = () => { throw new Error('mount unavailable') }
    expect(run(manifest, reader)).toMatchObject({ valid: false, refusal: 'MOD_BAD_DIGEST' })
  })

  it('returns the manifest on success', () => {
    const fixture = makeMod({ 'data/items.json': '{"items":[]}' })
    const { manifest, reader } = render(fixture)
    const result = run(manifest, reader)
    expect(result.valid).toBe(true)
    if (result.valid) {
      expect(result.manifest.dependencies).toEqual([])
      expect(result.manifest.files[0].path).toBe('data/items.json')
    }
  })
})
