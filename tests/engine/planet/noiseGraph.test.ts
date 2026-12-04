// spec: CITY-PLANET-R015.1, CITY-PLANET-R015.5, CITY-PLANET-R015.6
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

const root = `${process.cwd()}/`
const engine = join(root, 'planet-engine')
const graphs = join(engine, 'graphs')
const roles = ['elevation', 'detail', 'cavern', 'moisture']

interface Entry {
  id: string
  file: string
  sha256: string
  toolVersion: string
  role: string
  frequency: number
  amplitudeM: number
  seedOffset: number
}

interface Registry {
  recipeVersion: number
  recipeDigest: string
  graphs: Entry[]
}

const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')

/** The digest the build checks: one line per graph, in file order. */
function recipeDigest(entries: Entry[]): string {
  return sha256(entries
    .map(e => `${e.id}|${e.file}|${e.sha256}|${e.role}|${e.frequency}|${e.amplitudeM}|${e.seedOffset}\n`)
    .join(''))
}

function readRegistry(directory = graphs): Registry {
  return JSON.parse(readFileSync(join(directory, 'graphs.json'), 'utf8')) as Registry
}

const scratch: string[] = []
afterAll(() => {
  for (const directory of scratch) rmSync(directory, { recursive: true, force: true })
})

/** A copy of the crate without its build output, so a bad graph can be built in isolation. */
function copyCrate(): string {
  const directory = mkdtempSync(join(tmpdir(), 'planet-graphs-'))
  scratch.push(directory)
  cpSync(engine, directory, {
    recursive: true,
    filter: source => !/[\\/](target|tools)([\\/]|$)/.test(source.slice(engine.length)),
  })
  return directory
}

function build(directory: string) {
  return spawnSync('cargo', ['build', '--locked', '--target-dir', join(tmpdir(), 'planet-graphs-target')], {
    cwd: directory,
    encoding: 'utf8',
    env: { ...process.env, CARGO_TERM_COLOR: 'never' },
  })
}

function cargoRun(args: string[]) {
  return spawnSync('cargo', ['run', '--release', '--locked', '--quiet', '--manifest-path', join(engine, 'tools/fn2-reference/Cargo.toml'), '--', ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, CARGO_TERM_COLOR: 'never' },
  })
}

describe('noise graph registry', () => {
  // spec: CITY-PLANET-R015.1
  it('registry_roles_and_digests', () => {
    const registry = readRegistry()
    expect(registry.graphs.map(g => g.role).sort()).toEqual([...roles].sort())
    for (const entry of registry.graphs) {
      expect(entry.toolVersion).toBe('1.1.1')
      expect(entry.file).toBe(`${entry.id}.fn2`)
      const text = readFileSync(join(graphs, entry.file), 'utf8')
      expect(text.trim().split('\n')).toHaveLength(1)
      expect(entry.sha256).toBe(sha256(text))
    }
    expect(registry.recipeDigest).toBe(recipeDigest(registry.graphs))

    // A changed graph or registry value changes the digest, which the build refuses until the recipe version rises.
    const elevation = registry.graphs.find(g => g.role === 'elevation')!
    const editedGraph = registry.graphs.map(e => e === elevation
      ? { ...e, sha256: sha256(readFileSync(join(graphs, e.file), 'utf8') + ' ') }
      : e)
    const editedValue = registry.graphs.map(e => e === elevation ? { ...e, amplitudeM: e.amplitudeM + 1 } : e)
    expect(recipeDigest(editedGraph)).not.toBe(registry.recipeDigest)
    expect(recipeDigest(editedValue)).not.toBe(registry.recipeDigest)
  })

  // spec: CITY-PLANET-R015.5
  it('build_refuses_bad_graphs', () => {
    // A graph with a Checkerboard node (metadata index 2 of the pinned version).
    const unsupported = copyCrate()
    const registry = readRegistry(join(unsupported, 'graphs'))
    const checkerboard = Buffer.from('AgQ=\n')
    writeFileSync(join(unsupported, 'graphs/cavern.fn2'), checkerboard)
    for (const entry of registry.graphs) if (entry.id === 'cavern') entry.sha256 = sha256(checkerboard)
    registry.recipeDigest = recipeDigest(registry.graphs)
    writeFileSync(join(unsupported, 'graphs/graphs.json'), JSON.stringify(registry))
    const refusedNode = build(unsupported)
    expect(refusedNode.status).not.toBe(0)
    expect(refusedNode.stderr).toContain('NOISE_GRAPH_UNSUPPORTED Checkerboard')
    expect(refusedNode.stderr).toContain('(graph cavern)')

    // An edited file whose digest the registry does not know.
    const edited = copyCrate()
    const text = readFileSync(join(edited, 'graphs/elevation.fn2'), 'utf8')
    writeFileSync(join(edited, 'graphs/elevation.fn2'), `${text.trim()} \n`)
    const refusedDigest = build(edited)
    expect(refusedDigest.status).not.toBe(0)
    expect(refusedDigest.stderr).toContain('NOISE_GRAPH_DIGEST')
    expect(refusedDigest.stderr).toContain('(graph elevation)')

    // The committed graphs build.
    const clean = build(copyCrate())
    expect(clean.stderr).not.toContain('NOISE_GRAPH')
    expect(clean.status).toBe(0)
  }, 600_000)

  // spec: CITY-PLANET-R015.6
  it('reference_and_evaluator_agree', () => {
    const verified = cargoRun(['verify', 'planet-engine/graphs/graphs.json'])
    expect(verified.stderr).toBe('')
    expect(verified.status).toBe(0)
    const report = JSON.parse(readFileSync(join(root, 'build/planet/graphs-verify.json'), 'utf8')) as {
      id: string
      samples: number
      maxAbsError: number
      outputSha256: string
    }[]
    expect(report.map(r => r.id).sort()).toEqual(readRegistry().graphs.map(g => g.id).sort())
    for (const entry of report) {
      expect(entry.samples).toBe(64 * 64 * 4 * 3)
      expect(entry.maxAbsError).toBeLessThan(1e-4)
      expect(entry.outputSha256).toMatch(/^[0-9a-f]{64}$/)
    }

    // One graph per supported node and option agrees too.
    const coverage = cargoRun(['verify-coverage', 'planet-engine/tools/fn2-reference/fixtures/coverage'])
    expect(coverage.stderr).toBe('')
    expect(coverage.status).toBe(0)

    // The reference vectors of this fixture come from a graph with one changed Simplex constant.
    const mismatch = cargoRun(['verify-coverage', 'planet-engine/tools/fn2-reference/fixtures/mismatch'])
    expect(mismatch.status).toBe(1)
    expect(mismatch.stderr).toMatch(/^NOISE_GRAPH_MISMATCH \{"id":"cov-simplex","maxAbsError":[0-9.e-]+\}/)
  }, 600_000)
})
