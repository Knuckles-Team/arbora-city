/**
 * @file skill.test.ts
 * @description CITY-KIT-R015: the kit skill routes asset review through Arbora.
 */
// spec: CITY-KIT-R015
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const read = (path: string): string => readFileSync(join(REPO_ROOT, path), 'utf8')

describe('CITY-KIT-R015 kit skill', () => {
  it('skill_routes_review_through_arbora', () => {
    const text = read('skills/arbora-city-kit/SKILL.md') + read('skills/arbora-city-kit/references/review-loop.md')
    expect(text).toContain('fleet.call')
    expect(text).toContain('blender-connector')
    expect(text).not.toMatch(/mcp-for-blender/)
    expect(text).not.toMatch(/opencode\.json/)
  })
})
