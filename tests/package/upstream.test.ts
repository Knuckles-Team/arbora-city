/**
 * @file upstream.test.ts
 * @description CITY-PACKAGE-R013: one registry names every upstream project with
 * its tier, licence, pin and notice. The checker runs on the real repository and
 * on four fixtures that each break one rule.
 */
// spec: CITY-PACKAGE-R013
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ensureBuilt, walk } from '../support/build'
import { REPO_ROOT } from '../support/kit'

type Tier = 'runtime' | 'pipeline' | 'tool' | 'trial' | 'deferred' | 'reference'
type Kind = 'runtime' | 'tool'
interface Project {
  id: string
  name: string
  url: string
  tier: Tier
  /** `runtime` ships in the bundle, under a permissive licence; `tool` runs at build time only and never reaches `dist/`. */
  kind: Kind
  spdx: string
  pin: string
  notice: string | null
}
interface Registry {
  /** The permissive licences a `runtime` entry may carry. */
  allowedSpdx: string[]
  /** The OSI-approved licences a `tool` entry may carry. */
  osiSpdx: string[]
  projects: Project[]
}
interface Inputs {
  registry: Registry
  /** `dependencies`, `devDependencies` and `peerDependencies` of package.json. */
  dependencies: Record<string, string>
  devDependencies: Record<string, string>
  /** Repository paths of the kit lock files. */
  lockFiles: string[]
  /** Text of each `Cargo.toml` under planet-engine. */
  cargoManifests: string[]
  notices: string
}
type Refusal = 'UPSTREAM_TOOL_BUNDLED' | 'UPSTREAM_UNREGISTERED' | 'UPSTREAM_LICENCE_REFUSED' | 'UPSTREAM_NOTICE_MISSING' | 'UPSTREAM_TIER_VIOLATION'
interface Finding {
  code: Refusal
  id: string
}

const TIERS: readonly Tier[] = ['runtime', 'pipeline', 'tool', 'trial', 'deferred', 'reference']
const SHIPPED: readonly Tier[] = ['runtime', 'trial']
/** The kind each tier may take: shipped tiers are `runtime`, build-time tiers are `tool`; a candidate may be either. */
const KIND_OF_TIER: Partial<Record<Tier, Kind>> = { runtime: 'runtime', trial: 'runtime', pipeline: 'tool', tool: 'tool' }
const NOT_INSTALLED: readonly Tier[] = ['deferred', 'reference']
/** The licence text each SPDX term must carry in its notice section. */
const LICENCE_TEXT: Record<string, string> = {
  MIT: 'Permission is hereby granted, free of charge',
  Zlib: 'The origin of this software must not be misrepresented',
}
/** The copyright holders each shipped entry names in its notice section. */
const HOLDERS: Record<string, string[]> = {
  'jolt-physics': ['Jorrit Rouwe'],
  'recast-navigation': ['Mikko Mononen', 'Isaac Mason'],
}

const section = (notices: string, heading: string): string | undefined => {
  const parts = notices.split(/^## /m).slice(1)
  return parts.find((part) => part.split('\n', 1)[0]?.trim() === heading)
}

const check = (input: Inputs): Finding[] => {
  const findings: Finding[] = []
  const { registry, notices } = input
  const byId = new Map(registry.projects.map((p) => [p.id, p]))
  const allowed = new Set(registry.allowedSpdx)
  const osi = new Set(registry.osiSpdx)

  for (const project of registry.projects) {
    if (!TIERS.includes(project.tier)) findings.push({ code: 'UPSTREAM_TIER_VIOLATION', id: project.id })
    const terms = project.spdx.split(/\s+(?:AND|OR)\s+/)
    if (project.kind !== 'runtime' && project.kind !== 'tool') findings.push({ code: 'UPSTREAM_TIER_VIOLATION', id: project.id })
    else if (KIND_OF_TIER[project.tier] !== undefined && KIND_OF_TIER[project.tier] !== project.kind) findings.push({ code: 'UPSTREAM_TIER_VIOLATION', id: project.id })
    const licences = project.kind === 'tool' ? osi : allowed
    if (terms.some((term) => !licences.has(term))) findings.push({ code: 'UPSTREAM_LICENCE_REFUSED', id: project.id })
    if (SHIPPED.includes(project.tier)) {
      const text = project.notice === null ? undefined : section(notices, project.notice)
      const holders = HOLDERS[project.id] ?? []
      const complete =
        text !== undefined &&
        /Copyright/i.test(text) &&
        terms.every((term) => (LICENCE_TEXT[term] ? text.includes(LICENCE_TEXT[term]) : true)) &&
        holders.every((holder) => text.includes(holder))
      if (!complete) findings.push({ code: 'UPSTREAM_NOTICE_MISSING', id: project.id })
    }
  }

  const manifests = { ...input.dependencies, ...input.devDependencies }
  for (const [name, version] of Object.entries(input.dependencies)) {
    if (name === 'zod') continue
    const project = byId.get(name)
    if (!project) findings.push({ code: 'UPSTREAM_UNREGISTERED', id: name })
    else if (project.tier !== 'runtime' || project.pin !== version) findings.push({ code: 'UPSTREAM_TIER_VIOLATION', id: name })
  }
  for (const [name, version] of Object.entries(manifests)) {
    const project = byId.get(name)
    if (project && NOT_INSTALLED.includes(project.tier)) findings.push({ code: 'UPSTREAM_TIER_VIOLATION', id: name })
    if (project?.tier === 'pipeline' && project.pin !== version) findings.push({ code: 'UPSTREAM_TIER_VIOLATION', id: name })
  }
  for (const file of input.lockFiles) {
    const owner = registry.projects.find((p) => p.pin === file)
    if (!owner) findings.push({ code: 'UPSTREAM_UNREGISTERED', id: file })
    else if (owner.tier !== 'tool' && owner.tier !== 'trial') findings.push({ code: 'UPSTREAM_TIER_VIOLATION', id: owner.id })
  }
  for (const manifest of input.cargoManifests) {
    for (const project of registry.projects) {
      if (NOT_INSTALLED.includes(project.tier) && new RegExp(`^\\s*${project.id.replace(/-/g, '[-_]')}\\s*=`, 'm').test(manifest)) {
        findings.push({ code: 'UPSTREAM_TIER_VIOLATION', id: project.id })
      }
    }
  }
  return findings
}

/** The file names a tool's archive or binary goes by: the archive of its lock file, and the tool's own id. */
const toolNames = (projects: Project[], locks: Record<string, { url?: string; sha256?: string }>): { names: RegExp[]; digests: Set<string> } => {
  const names: RegExp[] = []
  const digests = new Set<string>()
  for (const project of projects.filter((p) => p.kind === 'tool' && /^kit\/.*\.lock\.json$/.test(p.pin))) {
    names.push(new RegExp(`^${project.id.replace(/[-_]/g, '[-_]?')}(?![a-z0-9])`, 'i'))
    const lock = locks[project.pin]
    if (lock?.url) names.push(new RegExp(`^${(lock.url.split('/').pop() ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
    if (lock?.sha256) digests.add(lock.sha256)
  }
  return { names, digests }
}

/** Every `tool` file in a built tree: a file named for a tool or its archive, or equal to the archive's digest. */
const toolBytesIn = (dir: string, projects: Project[], locks: Record<string, { url?: string; sha256?: string }>): Finding[] => {
  const { names, digests } = toolNames(projects, locks)
  const findings: Finding[] = []
  for (const file of walk(dir)) {
    const base = file.split('/').pop() ?? file
    const hit = names.some((n) => n.test(base)) || digests.has(createHash('sha256').update(readFileSync(join(dir, file))).digest('hex'))
    if (hit) findings.push({ code: 'UPSTREAM_TOOL_BUNDLED', id: file })
  }
  return findings
}

const readLocks = (files: string[]): Record<string, { url?: string; sha256?: string }> =>
  Object.fromEntries(files.map((f) => [f, JSON.parse(readFileSync(join(REPO_ROOT, f), 'utf8')) as { url?: string; sha256?: string }]))

const walkFiles = (dir: string, match: RegExp): string[] => {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'target') continue
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) out.push(...walkFiles(path, match))
    else if (match.test(entry)) out.push(path)
  }
  return out
}

const load = (): Inputs => {
  const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>
    devDependencies?: Record<string, string>
  }
  return {
    registry: JSON.parse(readFileSync(join(REPO_ROOT, '.config/upstream.json'), 'utf8')) as Registry,
    dependencies: pkg.dependencies ?? {},
    devDependencies: pkg.devDependencies ?? {},
    lockFiles: walkFiles(join(REPO_ROOT, 'kit'), /\.lock\.json$/).map((p) => relative(REPO_ROOT, p)),
    cargoManifests: walkFiles(join(REPO_ROOT, 'planet-engine'), /^Cargo\.toml$/).map((p) => readFileSync(p, 'utf8')),
    notices: readFileSync(join(REPO_ROOT, 'THIRD_PARTY_NOTICES.md'), 'utf8'),
  }
}

const clone = (input: Inputs): Inputs => structuredClone(input)

describe('the upstream registry', () => {
  // spec: CITY-PACKAGE-R013
  it('tiers_licences_pins_and_notices', () => {
    const real = load()
    expect(check(real)).toEqual([])
    expect(real.registry.projects.map((p) => `${p.id}:${p.tier}:${p.spdx}`)).toEqual([
      'jolt-physics:runtime:MIT',
      'recast-navigation:runtime:MIT AND Zlib',
      'meshoptimizer:pipeline:MIT',
      'blender:tool:GPL-3.0-or-later',
      'material-maker:tool:MIT',
      'fastnoise2:tool:MIT',
      'effekseer-webgl:reference:MIT',
      'ktx-software:tool:Apache-2.0',
      'ozz-animation:deferred:MIT',
      'terrain3d:reference:MIT',
      'godot-voxel:reference:MIT',
      'the-forge:reference:Apache-2.0',
      'spark:reference:MIT',
      'three-geospatial:reference:MIT',
      '3dtiles-renderer:reference:Apache-2.0',
    ])
    expect(real.registry.allowedSpdx).toEqual(['MIT', 'Zlib', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause'])

    // Every dependency other than zod is a runtime entry with an equal pin.
    const byId = new Map(real.registry.projects.map((p) => [p.id, p]))
    for (const [name, version] of Object.entries(real.dependencies)) {
      if (name === 'zod') continue
      expect(byId.get(name)?.tier, name).toBe('runtime')
      expect(byId.get(name)?.pin, name).toBe(version)
    }
    // Every kit lock file belongs to a tool or trial entry.
    for (const file of real.lockFiles) {
      const owner = real.registry.projects.find((p) => p.pin === file)
      expect(['tool', 'trial'], file).toContain(owner?.tier)
    }
    // Each pin has the shape of its tier.
    for (const p of real.registry.projects) {
      if (p.tier === 'runtime' || p.tier === 'pipeline') expect(p.pin, p.id).toMatch(/^(npm:@knuckles-team\/arbora-city-jolt@)?\d+\.\d+\.\d+(-city\.\d+)?$/)
      if (p.tier === 'tool' || p.tier === 'trial') expect(p.pin, p.id).toMatch(/^kit\/[a-z0-9-]+\.lock\.json$/)
      if (p.tier === 'deferred' || p.tier === 'reference') expect(p.pin, p.id).toMatch(/^[0-9a-f]{40}$/)
    }

    // a shipped (runtime) entry stays permissive; a build-time tool may carry any OSI licence, and only an OSI one
    const gpl = clone(real)
    gpl.registry.projects.push({ id: 'gpl-runtime', name: 'x', url: 'https://example.invalid', tier: 'runtime', kind: 'runtime', spdx: 'GPL-3.0-or-later', pin: '1.0.0', notice: null })
    expect(check(gpl).filter((f) => f.id === 'gpl-runtime')).toContainEqual({ code: 'UPSTREAM_LICENCE_REFUSED', id: 'gpl-runtime' })
    const proprietary = clone(real)
    proprietary.registry.projects.push({ id: 'closed-tool', name: 'x', url: 'https://example.invalid', tier: 'tool', kind: 'tool', spdx: 'LicenseRef-Proprietary', pin: 'kit/closed.lock.json', notice: null })
    expect(check(proprietary)).toEqual([{ code: 'UPSTREAM_LICENCE_REFUSED', id: 'closed-tool' }])
    const wrongKind = clone(real)
    wrongKind.registry.projects.find((p) => p.id === 'blender')!.kind = 'runtime'
    expect(check(wrongKind)).toContainEqual({ code: 'UPSTREAM_TIER_VIOLATION', id: 'blender' })

    const noNotice = clone(real)
    noNotice.notices = noNotice.notices.replace(/^## Recast Navigation and recast-navigation-js[\s\S]*?(?=^## )/m, '').replace(/^## Recast Navigation and recast-navigation-js[\s\S]*$/m, '')
    expect(check(noNotice)).toEqual([{ code: 'UPSTREAM_NOTICE_MISSING', id: 'recast-navigation' }])

    const reference = clone(real)
    reference.dependencies['terrain3d'] = '1.0.0'
    expect(check(reference)).toEqual([
      { code: 'UPSTREAM_TIER_VIOLATION', id: 'terrain3d' },
      { code: 'UPSTREAM_TIER_VIOLATION', id: 'terrain3d' },
    ])

    const unlisted = clone(real)
    unlisted.dependencies['left-pad'] = '1.3.0'
    expect(check(unlisted)).toEqual([{ code: 'UPSTREAM_UNREGISTERED', id: 'left-pad' }])
  })

  // spec: CITY-PACKAGE-R013
  it('no_tool_bytes_reach_dist', () => {
    const real = load()
    const locks = readLocks(real.lockFiles)
    const tools = real.registry.projects.filter((p) => p.kind === 'tool')
    expect(tools.map((p) => p.id)).toEqual(expect.arrayContaining(['blender', 'material-maker', 'fastnoise2', 'ktx-software']))
    // the built package holds no tool, its archive or its binary
    expect(toolBytesIn(ensureBuilt(), real.registry.projects, locks)).toEqual([])

    // the scan sees a tool: a tree holding Blender's archive under its release name, and one holding its digest under another name
    const fixture = mkdtempSync(join(tmpdir(), 'dist-'))
    mkdirSync(join(fixture, 'assets'))
    writeFileSync(join(fixture, 'assets', 'blender-4.5.3-linux-x64.tar.xz'), 'x')
    const renamed = Buffer.from('a tool archive')
    writeFileSync(join(fixture, 'assets', 'data.bin'), renamed)
    const withDigest = { ...locks, 'kit/material-maker.lock.json': { ...locks['kit/material-maker.lock.json'], sha256: createHash('sha256').update(renamed).digest('hex') } }
    expect(toolBytesIn(fixture, real.registry.projects, withDigest).map((f) => f.id).sort()).toEqual(['assets/blender-4.5.3-linux-x64.tar.xz', 'assets/data.bin'])
  }, 600_000)
})
