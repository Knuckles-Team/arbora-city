// spec: CITY-CAPTURE-R003.1
import { execSync } from 'node:child_process'
import { describe, it, expect } from 'vitest'
import { readApproved, APPROVED_KEYS, APPROVED_PATH } from '../../../e2e/capture/compare'

describe('approved_file_shape_and_no_png_tracked', () => {
  it('holds exactly the 8 camera-time keys', () => {
    const approved = readApproved()
    expect(Object.keys(approved).sort()).toEqual([...APPROVED_KEYS].sort())
    expect(Object.keys(approved)).toHaveLength(8)
  })

  it('decodes each grid to exactly 2304 bytes and keeps a 64-hex sha256', () => {
    const approved = readApproved()
    for (const [key, value] of Object.entries(approved)) {
      expect(Buffer.from(value.grid, 'base64'), key).toHaveLength(2304)
      expect(value.sha256, key).toMatch(/^[0-9a-f]{64}$/)
    }
  })

  it('tracks no .png files under e2e/goldens/', () => {
    const tracked = execSync('git ls-files e2e/goldens', { encoding: 'utf8' })
      .split('\n').filter(Boolean)
    expect(tracked.length).toBeGreaterThan(0)
    for (const path of tracked) {
      expect(path.endsWith('.png'), path).toBe(false)
      expect(path.endsWith('.json'), path).toBe(true)
    }
    expect(tracked).toContain('e2e/goldens/approved.json')
  })
})
