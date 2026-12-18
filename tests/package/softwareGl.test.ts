/**
 * @file softwareGl.test.ts
 * @description CITY-PACKAGE-R014.1: one flag set renders every browser suite in software, on every host.
 * CITY-PACKAGE-R014.2: one pinned browser context, no retries, one time zone.
 */
// spec: CITY-PACKAGE-R014.1
// spec: CITY-PACKAGE-R014.2
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PINNED_CONTEXT, SOFTWARE_GL_ARGS } from '../../scripts/software-gl.mjs'

const ROOT = join(__dirname, '..', '..')
const read = (file: string): string => readFileSync(join(ROOT, file), 'utf8')

describe('software rendering', () => {
  // spec: CITY-PACKAGE-R014.1
  it('one_flag_set_serves_every_browser_suite', () => {
    expect(SOFTWARE_GL_ARGS).toContain('--use-angle=swiftshader')
    expect(SOFTWARE_GL_ARGS).toContain('--enable-unsafe-swiftshader')
    expect(read('playwright.config.ts')).toContain('launchOptions: { args: SOFTWARE_GL_ARGS }')
    expect(read('e2e/control.config.ts')).toContain('args: SOFTWARE_GL_ARGS')
    expect(read('e2e/universe-preview.config.ts')).toContain('args: SOFTWARE_GL_ARGS')
    expect(read('scripts/play.mjs')).toContain('SOFTWARE_GL_ARGS')
    expect(read('scripts/doctor.mjs')).toContain('SOFTWARE_GL_ARGS')
    const strays = readdirSync(join(ROOT, 'e2e'), { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.ts'))
      .filter((f) => /swiftshader|use-angle|use-gl=/.test(read(join('e2e', f))))
    expect(strays).toEqual([])
  })

  // spec: CITY-PACKAGE-R014.2
  it('context_is_pinned_and_retries_are_off', () => {
    expect(PINNED_CONTEXT).toEqual({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
      locale: 'en-US',
      timezoneId: 'UTC',
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    })
    const config = read('playwright.config.ts')
    expect(config).toContain('retries: 0')
    expect(config).toContain('...PINNED_CONTEXT')
    expect(new Date(0).getTimezoneOffset()).toBe(0)
    expect(process.env.TZ).toBe('UTC')
    const capped = read('scripts/capped.sh')
    expect(capped).toContain('nice -n 15')
    expect(statSync(join(ROOT, 'scripts/capped.sh')).mode & 0o111).not.toBe(0)
  })
})
