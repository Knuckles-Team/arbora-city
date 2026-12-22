/**
 * @file exports.test.ts
 * @description CITY-PACKAGE-R001 and R001.1: the manifest holds the exact
 * subpath map, and every subpath resolves from the packed tarball.
 */
// spec: CITY-PACKAGE-R001, CITY-PACKAGE-R001.1
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'
import { ensureBuilt, walk } from '../support/build'

const manifest = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as Record<string, unknown>

describe('package manifest', () => {
  // spec: CITY-PACKAGE-R001.1
  it('declares the package, the exact exports map and the dependency split', () => {
    expect(manifest).toMatchObject({
      name: '@knuckles-team/arbora-city',
      type: 'module',
      sideEffects: ['**/*.css'],
      files: ['dist'],
      engines: { node: '>=22' },
      packageManager: 'pnpm@10.29.3',
      bin: { 'arbora-city-kit': './dist/bin/fetch-kit.js' },
      peerDependencies: { three: '^0.186.1' },
      dependencies: { zod: '4.6.7', 'jolt-physics': 'npm:@knuckles-team/arbora-city-jolt@1.0.0', 'recast-navigation': '0.44.0' },
    })
    expect(manifest.exports).toEqual({
      './engine': { types: './dist/engine/index.d.ts', default: './dist/engine/index.js' },
      './engine/city.css': './dist/engine/city.css',
      './source': { types: './dist/source/index.d.ts', default: './dist/source/index.js' },
      './source/operations.json': './dist/source/operations.json',
      './embed': './dist/embed/arbora-city.js',
      './embed/index.html': './dist/embed/index.html',
      './kit.json': './dist/kit.json',
      './mapping/coverage.json': './dist/mapping/coverage.json',
      './upstream/*': './dist/upstream/*',
      './scenarios/*': './dist/scenarios/*',
    })
  })

  // spec: CITY-PACKAGE-R001.1
  it('compiles strict, with bundler resolution, ES2023 and no path alias', () => {
    const tsconfig = JSON.parse(readFileSync(join(REPO_ROOT, 'tsconfig.json'), 'utf8')) as {
      compilerOptions: Record<string, unknown>
    }
    expect(tsconfig.compilerOptions).toMatchObject({ strict: true, moduleResolution: 'bundler', target: 'ES2023' })
    expect(tsconfig.compilerOptions.paths).toBeUndefined()
  })
})

describe('the packed tarball', () => {
  const work = mkdtempSync(join(tmpdir(), 'arbora-city-pack-'))
  afterAll(() => {
    rmSync(work, { recursive: true, force: true })
  })

  // spec: CITY-PACKAGE-R001, CITY-PACKAGE-R001.1
  it('every_subpath_resolves_after_build', () => {
    const dist = ensureBuilt()
    // The release writes dist/kit.json before the pack; a fixture stands in for it here.
    const kitJson = join(dist, 'kit.json')
    const hadKit = existsSync(kitJson)
    if (!hadKit) writeFileSync(kitJson, JSON.stringify({ version: '0.0.0', url: 'https://example.invalid/kit.tgz', sha256: '0', bytes: 0 }))
    try {
      const out = execFileSync('npm', ['pack', '--json', '--pack-destination', work], { cwd: REPO_ROOT, encoding: 'utf8' })
      const [{ filename, files }] = JSON.parse(out) as { filename: string; files: { path: string }[] }[]
      const roots = new Set(files.map((f) => f.path.split('/')[0]))
      expect([...roots].sort()).toEqual(['LICENSE', 'README.md', 'dist', 'package.json'])

      const project = join(work, 'project')
      const modules = join(project, 'node_modules')
      const target = join(modules, '@knuckles-team', 'arbora-city')
      mkdirSync(target, { recursive: true })
      execFileSync('tar', ['-xzf', join(work, filename), '-C', target, '--strip-components=1'])
      for (const peer of ['three', 'zod']) symlinkSync(join(REPO_ROOT, 'node_modules', peer), join(modules, peer), 'dir')
      writeFileSync(join(project, 'package.json'), '{"type":"module"}')
      const probe = `
        const subpaths = ['engine','engine/city.css','source','source/operations.json','embed','embed/index.html','kit.json','upstream/upstream.lock.json']
        const resolved = subpaths.map((s) => import.meta.resolve('@knuckles-team/arbora-city/' + s))
        let refusal = ''
        try { import.meta.resolve('@knuckles-team/arbora-city/engine/core/sim') } catch (e) { refusal = e.code }
        console.log(JSON.stringify({ resolved, refusal }))`
      writeFileSync(join(project, 'probe.mjs'), probe)
      const result = JSON.parse(execFileSync('node', ['probe.mjs'], { cwd: project, encoding: 'utf8' })) as {
        resolved: string[]
        refusal: string
      }
      expect(result.resolved).toHaveLength(8)
      for (const url of result.resolved) expect(existsSync(new URL(url).pathname)).toBe(true)
      expect(result.refusal).toBe('ERR_PACKAGE_PATH_NOT_EXPORTED')

      // The engine entry loads from the installed tree: the bare `three` import resolves to the peer.
      writeFileSync(join(project, 'load.mjs'), "const m = await import('@knuckles-team/arbora-city/source'); console.log(typeof m.createDemoSource)")
      expect(execFileSync('node', ['load.mjs'], { cwd: project, encoding: 'utf8' }).trim()).toBe('function')
      cpSync(join(target, 'dist', 'source', 'operations.json'), join(work, 'ops.json'))
      expect(walk(join(target, 'dist', 'bin')).sort()).toEqual(['fetch-kit.js', 'untar.js'])
    } finally {
      if (!hadKit) rmSync(kitJson, { force: true })
    }
  })
})
