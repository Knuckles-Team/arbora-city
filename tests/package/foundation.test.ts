// spec: CITY-ARCH-R011
/**
 * @file foundation.test.ts
 * @description CITY-ARCH-R011: the toolchain and the languages are closed.
 * The game is TypeScript 6 with strict, targeting ES2023 modules; Rust (edition
 * 2024, the toolchain of planet-engine/rust-toolchain.toml) compiles to
 * wasm32-unknown-unknown and lives only under planet-engine/; Python 3.14 runs
 * Blender 4.5.3 headless for the asset kit and lives only under kit/; Node 22
 * or newer runs the tools, the tests and the session server; pnpm 10 is the
 * package manager; and the runtime dependencies are exactly zod and the peer
 * three 0.186.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const git = (...args: string[]): string[] =>
  execFileSync('git', ['ls-files', ...args], { cwd: REPO_ROOT, encoding: 'utf8' }).trim().split('\n').filter(Boolean)

describe('toolchain_and_languages_are_closed', () => {
  it('pins TypeScript 6, strict mode and ES2023 targets', () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'))
    expect(pkg.devDependencies.typescript).toMatch(/^~?6\./)

    const tsconfig = JSON.parse(readFileSync(join(REPO_ROOT, 'tsconfig.json'), 'utf8'))
    expect(tsconfig.compilerOptions.target).toBe('ES2023')
    expect(tsconfig.compilerOptions.strict).toBe(true)
    // ES2023 modules, ESNext modules
    expect(tsconfig.compilerOptions.module).toBe('ESNext')
  })

  it('lists exactly zod as a runtime dependency and three as a peer dependency', () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'))
    expect(Object.keys(pkg.dependencies)).toEqual(['zod'])
    expect(Object.keys(pkg.peerDependencies)).toEqual(['three'])
    expect(pkg.dependencies.zod).toMatch(/^\^4\./)
    expect(pkg.peerDependencies.three).toMatch(/^\^0\.186\./)
  })

  it('runs on Node 22 or newer and pnpm 10', () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'))
    expect(pkg.engines.node).toBe('>=22')
    expect(pkg.packageManager).toMatch(/^pnpm@10\./)
  })

  it('keeps every tracked src/ file in a .ts, .css, .json or .html', () => {
    for (const file of git('src')) {
      expect(
        /\.(ts|tsx|css|json|html)$/.test(file),
        `${file} must end in .ts, .css, .json or .html`,
      ).toBe(true)
    }
  })

  it('keeps every tracked .rs outside third_party/ under planet-engine/', () => {
    for (const file of git('*.rs').filter((f) => !f.startsWith('third_party/'))) {
      expect(file.startsWith('planet-engine/'), `${file} must live under planet-engine/`).toBe(true)
    }
  })

  it('keeps every tracked .py outside third_party/ under kit/', () => {
    for (const file of git('*.py').filter((f) => !f.startsWith('third_party/'))) {
      expect(file.startsWith('kit/'), `${file} must live under kit/`).toBe(true)
    }
  })

  it('compiles Rust to wasm32-unknown-unknown under the pinned toolchain', () => {
    const toolchain = readFileSync(join(REPO_ROOT, 'planet-engine', 'rust-toolchain.toml'), 'utf8')
    expect(toolchain).toMatch(/targets = \["wasm32-unknown-unknown"\]/)
    const cargo = readFileSync(join(REPO_ROOT, 'planet-engine', 'Cargo.toml'), 'utf8')
    expect(cargo).toMatch(/^edition = "2024"/m)
  })
})
