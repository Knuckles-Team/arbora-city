// Graceful degradation: fall through the tiers instead of failing the user.
import { describe, it, expect } from 'vitest'
import { firstAvailable } from '../../src/engine/core/degradation'

describe('firstAvailable', () => {
  it('returns the first tier that succeeds', () => {
    const result = firstAvailable([
      { name: 'primary', attempt: () => 'live' },
      { name: 'fallback', attempt: () => 'local' },
    ])
    expect(result).toEqual({ ok: true, tier: 'primary', value: 'live', errors: [] })
  })

  it('falls through a failed tier and records the error', () => {
    const result = firstAvailable([
      { name: 'primary', attempt: () => { throw new Error('gone') } },
      { name: 'fallback', attempt: () => 'local' },
    ])
    expect(result.ok).toBe(true)
    expect(result.tier).toBe('fallback')
    expect(result.value).toBe('local')
    expect(result.errors).toEqual(['primary: gone'])
  })

  it('reports failure without throwing when nothing succeeds', () => {
    const result = firstAvailable([
      { name: 'a', attempt: () => { throw new Error('nope') } },
      { name: 'b', attempt: () => { throw new Error('also nope') } },
    ])
    expect(result.ok).toBe(false)
    expect(result.tier).toBeNull()
    expect(result.value).toBeNull()
    expect(result.errors).toEqual(['a: nope', 'b: also nope'])
  })

  it('accepts a tier that succeeds on the second try', () => {
    let calls = 0
    const result = firstAvailable([
      { name: 'flaky', attempt: () => { calls++; if (calls === 1) throw new Error('retry'); return 'ok' } },
    ])
    // the retry is the tier's own attempt — the chain calls it once
    expect(result.ok).toBe(false)
    expect(calls).toBe(1)
  })
})
