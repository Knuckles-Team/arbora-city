/**
 * @file foundation.test.ts
 * @description CITY-ARCH-R011: the toolchain and the languages are closed. The
 * runtime dependencies are pinned exactly, and each language lives in its folder.
 */
// spec: CITY-ARCH-R011
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const tracked = (): string[] =>
  execFileSync('git', ['ls-files', '-z'], { cwd: REPO_ROOT, maxBuffer: 64 * 1024 * 1024 })
    .toString('utf8')
    .split('\0')
    .filter(Boolean)

describe('the closed toolchain', () => {
  // spec: CITY-ARCH-R011
  it('toolchain_and_languages_are_closed', () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>
      peerDependencies: Record<string, string>
      engines: { node: string }
    }
    expect(Object.keys(pkg.dependencies).sort()).toEqual(['jolt-physics', 'recast-navigation', 'zod'])
    for (const [name, version] of Object.entries(pkg.dependencies)) {
      expect(version, `${name} is pinned exactly`).toMatch(/^(npm:@knuckles-team\/arbora-city-jolt@)?\d+\.\d+\.\d+(-city\.\d+)?$/)
    }
    expect(pkg.dependencies['jolt-physics']).toBe('npm:@knuckles-team/arbora-city-jolt@1.0.0')
    expect(pkg.dependencies['recast-navigation']).toBe('0.44.0')
    expect(Object.keys(pkg.peerDependencies)).toContain('three')
    expect(pkg.engines.node).toBe('>=22')

    const files = tracked()
    const underSrc = files.filter((f) => f.startsWith('src/'))
    expect(underSrc.length).toBeGreaterThan(0)
    expect(underSrc.filter((f) => !/\.(ts|css|json|html)$/.test(f))).toEqual([])
    const outside = (f: string): boolean => !f.startsWith('third_party/')
    expect(files.filter((f) => f.endsWith('.rs') && outside(f) && !f.startsWith('planet-engine/'))).toEqual([])
    expect(files.filter((f) => f.endsWith('.py') && outside(f) && !f.startsWith('kit/') && !f.startsWith('skills/'))).toEqual([])
  })
})

describe('one collision implementation', () => {
  // spec: CITY-AVATAR-R009.9
  it('one_collision_implementation', () => {
    const files = tracked()
    expect(files.filter((f) => f.startsWith('src/game/physics/collisions/'))).toEqual([])
    const banned = /export\s+(?:async\s+)?(?:function|const|let|class)\s+(?:raycast|queryOverlaps|detectCollision)\b/
    const offenders = files
      .filter((f) => f.startsWith('src/') && f.endsWith('.ts') && !f.startsWith('src/engine/physics/jolt/'))
      .filter((f) => banned.test(readFileSync(join(REPO_ROOT, f), 'utf8')))
    expect(offenders).toEqual([])
  })
})
