/**
 * @file settle.test.ts
 * @description CITY-PACKAGE-R014.8: the golden settle check counts frame reads and reads no clock.
 */
// spec: CITY-PACKAGE-R014.8
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SETTLE_MAX_READS, settle } from '../../../e2e/capture/settle'

const sequence = (digests: string[]): (() => Promise<string>) => {
  let i = 0
  return () => Promise.resolve(digests[Math.min(i++, digests.length - 1)])
}

describe('settle', () => {
  // spec: CITY-PACKAGE-R014.8
  it('settle_counts_reads_and_never_reads_the_clock', async () => {
    expect(SETTLE_MAX_READS).toBe(400)
    expect(await settle(sequence(['a', 'b', 'b']))).toBe(3)
    let n = 0
    await expect(settle(() => Promise.resolve(String(n++)), 5)).rejects.toThrow('the frame did not settle within 5 reads')
    expect(n).toBe(5)
    const source = readFileSync(join(__dirname, '..', '..', '..', 'e2e', 'capture', 'settle.ts'), 'utf8')
    expect(source).not.toMatch(/\bDate\b|performance\.|setTimeout/)
    const browserSource = readFileSync(join(__dirname, '..', '..', '..', 'e2e', 'capture', 'browser.ts'), 'utf8')
    expect(browserSource).not.toMatch(/timeout: \d/)
    const golden = readFileSync(join(__dirname, '..', '..', '..', 'e2e', 'capture', 'golden.browser.ts'), 'utf8')
    expect(golden).not.toMatch(/setTimeout\((?!3_600_000)/)
    expect(golden.match(/test\.setTimeout\(3_600_000\)/g)).toHaveLength(5)
  })
})
