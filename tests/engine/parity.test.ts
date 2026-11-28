/**
 * @file parity.test.ts
 * @description One system, two views (CITY-WORLD-R043): every work action
 * has a host route or a recorded gap that names an existing requirement row.
 * Which routes exist is the host's concern, so the host page tests the route
 * half; this suite checks the gap rows that live in this repository.
 */
// spec: CITY-WORLD-R043
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PARITY } from '../../src/engine/core/parity'

const ROOT = join(__dirname, '..', '..')

describe('parity', () => {
  it('names a gap row that exists for every work action without a host route', () => {
    const reqs = readFileSync(join(ROOT, 'specs/world/requirements.md'), 'utf8')
    const work = PARITY.filter((p) => p.kind === 'work')
    expect(work.length).toBeGreaterThan(0)
    for (const w of work) {
      if (w.route) continue
      expect(w.gap, `${w.action} needs a named gap`).toMatch(/^CITY-WORLD-R\d+$/)
      expect(reqs.includes(`\`${w.gap}\``)).toBe(true)
    }
  })
})
