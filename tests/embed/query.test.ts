/**
 * @file query.test.ts
 * @description CITY-PACKAGE-R004.2: the embed page's URL parameters parse —
 * every mount names its world seed — and every bad value refuses by name.
 */
// spec: CITY-PACKAGE-R004.2
import { describe, expect, it } from 'vitest'
import { EmbedQueryError } from '../../src/embed/errors'
import { boot } from '../../src/embed/main'
import { parseEmbedQuery } from '../../src/embed/query'

const refusal = (search: string, hostPresent = false): EmbedQueryError => {
  try {
    parseEmbedQuery(search, { hostPresent })
  } catch (err) {
    if (err instanceof EmbedQueryError) return err
    throw err
  }
  throw new Error(`${search} parsed`)
}

describe('parseEmbedQuery', () => {
  // spec: CITY-PACKAGE-R004.2
  it('every_parameter_parses_and_every_bad_value_refuses_by_name', async () => {
    // A world seed is always named: the missing seed refuses by name.
    const missing = refusal('')
    expect(missing.code).toBe('BAD_QUERY')
    expect(missing.param).toBe('seed')
    expect(parseEmbedQuery('?seed=1')).toEqual({
      seed: 1,
      scenario: null,
      speed: 1,
      time: '08:00',
      quality: 'auto',
      source: 'demo',
      passthrough: {},
    })
    expect(parseEmbedQuery('?seed=1', { hostPresent: true }).source).toBe('host')

    // Each of the six parameters parses; the seed is required, the rest default.
    expect(parseEmbedQuery('?seed=0').seed).toBe(0)
    expect(parseEmbedQuery('?seed=4294967295').seed).toBe(4294967295)
    expect(parseEmbedQuery('?seed=1&scenario=outage').scenario).toBe('outage')
    expect(parseEmbedQuery('?seed=1&scenario=scenarios/my-run.json').scenario).toBe('scenarios/my-run.json')
    for (const speed of [1, 2, 4]) expect(parseEmbedQuery(`?seed=1&speed=${speed}`).speed).toBe(speed)
    // 0 starts paused only in the sandbox.
    expect(parseEmbedQuery('?seed=1&sandbox=1&speed=0').speed).toBe(0)
    expect(() => parseEmbedQuery('?seed=1&speed=0')).toThrow(EmbedQueryError)
    expect(parseEmbedQuery('?seed=1&time=00:00').time).toBe('00:00')
    expect(parseEmbedQuery('?seed=1&time=23:59').time).toBe('23:59')
    for (const quality of ['low', 'medium', 'high', 'auto']) expect(parseEmbedQuery(`?seed=1&quality=${quality}`).quality).toBe(quality)
    expect(parseEmbedQuery('?seed=1&source=demo', { hostPresent: true }).source).toBe('demo')
    expect(parseEmbedQuery('?seed=1&source=host', { hostPresent: true }).source).toBe('host')
    expect(parseEmbedQuery('?seed=7&scenario=outage&speed=4&time=22:00&quality=low')).toMatchObject({
      seed: 7,
      scenario: 'outage',
      speed: 4,
      time: '22:00',
      quality: 'low',
      source: 'demo',
    })

    // The names other rows own pass through.
    expect(parseEmbedQuery('?seed=1&hud=debug&renderer=2d&record=1&replay=bundles/a.json').passthrough).toEqual({
      hud: 'debug',
      renderer: '2d',
      record: '1',
      replay: 'bundles/a.json',
    })
    expect(parseEmbedQuery('?seed=1&profile=phone&hud=perf').passthrough).toEqual({ profile: 'phone', hud: 'perf' })

    // Each bad value refuses and names its parameter; so does the missing seed.
    const bad: [string, string][] = [
      ['', 'seed'],
      ['?seed=-1', 'seed'],
      ['?seed=4294967296', 'seed'],
      ['?seed=1.5', 'seed'],
      ['?seed=abc', 'seed'],
      ['?seed=1&scenario=../etc/passwd', 'scenario'],
      ['?seed=1&scenario=https://example.test/x.json', 'scenario'],
      ['?seed=1&scenario=Outage', 'scenario'],
      ['?seed=1&speed=3', 'speed'],
      ['?seed=1&speed=0', 'speed'],
      ['?seed=1&time=24:00', 'time'],
      ['?seed=1&time=8:00', 'time'],
      ['?seed=1&time=12:60', 'time'],
      ['?seed=1&quality=ultra', 'quality'],
      ['?seed=1&source=live', 'source'],
      ['?colour=red', 'colour'],
      ['?seed=1&seed=2', 'seed'],
    ]
    for (const [search, param] of bad) {
      const err = refusal(search)
      expect(err.code, search).toBe('BAD_QUERY')
      expect(err.param, search).toBe(param)
    }

    // The demo-only parameters refuse with the host source; the seed parses with either source.
    for (const param of ['scenario', 'speed', 'time']) {
      const value = { scenario: 'outage', speed: '4', time: '22:00' }[param]
      const err = refusal(`?seed=1&source=host&${param}=${value}`, true)
      expect(err.code).toBe('DEMO_ONLY_PARAM')
      expect(err.param).toBe(param)
    }
    expect(parseEmbedQuery('?seed=7&source=host', { hostPresent: true }).source).toBe('host')

    // A missing host refuses HOST_MISSING and never falls back to demo.
    expect(refusal('?source=host&seed=1').code).toBe('HOST_MISSING')
    const container = document.createElement('div')
    let mounted = 0
    const handle = await boot({
      container,
      search: '?source=host&seed=1',
      readHost: () => Promise.resolve(null),
      mountCity: () => {
        mounted++
        throw new Error('no city mounts')
      },
      dev: false,
    })
    expect(handle).toBeNull()
    expect(mounted).toBe(0)
    expect(container.querySelector('[role=alert]')?.getAttribute('data-code')).toBe('HOST_MISSING')

    // A bad query shows the banner `Bad query: <param>` and mounts no city.
    const page = document.createElement('div')
    expect(await boot({ container: page, search: '?seed=1&speed=3', readHost: () => Promise.resolve(null), dev: false })).toBeNull()
    expect(page.textContent).toBe('Bad query: speed')
  })
})
