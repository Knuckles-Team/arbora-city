/**
 * @file design-tokens.test.ts
 * @description CITY-KIT-R001.1: the scene-colour provenance of style.json is
 * verified against the @knuckles-team/arbora-design-tokens package payload.
 */
// spec: CITY-KIT-R001.1
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const CHECK = join(REPO_ROOT, 'scripts', 'design-tokens-check.mjs')
const STYLE = join(REPO_ROOT, 'kit', 'style', 'style.json')

function runCheck(...args: string[]) {
  return spawnSync(process.execPath, [CHECK, ...args], { cwd: REPO_ROOT, encoding: 'utf8' })
}

describe('CITY-KIT-R001.1 scene-colour provenance', () => {
  it('scene_color_provenance_matches_the_token_package', () => {
    // The committed style file passes: every entry names a package token and
    // every direct entry equals the token's light value.
    const result = runCheck()
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('matches the design-token package')
  })

  it('provenance_check_fails_naming_the_offending_entry', () => {
    const dir = mkdtempSync(join(tmpdir(), 'city-tokens-'))
    try {
      const style = JSON.parse(readFileSync(STYLE, 'utf8'))
      const tampered = join(dir, 'style.json')

      // A direct entry whose hex does not equal its claimed token fails,
      // naming the entry.
      style.sceneColors['wall-gateway'] = { hex: '#04bd88', token: '--chart-1', derivation: 'direct' }
      writeFileSync(tampered, JSON.stringify(style))
      const drift = runCheck(tampered)
      expect(drift.status).toBe(1)
      expect(drift.stderr).toContain('wall-gateway')
      expect(drift.stderr).toContain('--chart-1')

      // A claimed token absent from the package fails, naming the entry.
      style.sceneColors['wall-gateway'] = { hex: '#3e634f', token: '--no-such-token', derivation: 'direct' }
      writeFileSync(tampered, JSON.stringify(style))
      const missing = runCheck(tampered)
      expect(missing.status).toBe(1)
      expect(missing.stderr).toContain('wall-gateway')
      expect(missing.stderr).toContain('--no-such-token')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }

    // The committed style file still passes.
    expect(runCheck().status).toBe(0)
  })
})
