/**
 * @file openCity.ts
 * @description `openCity`: the one helper the browser suites use to open the
 * embed page on the demo source (CITY-PACKAGE-R004.4). It builds the URL with
 * the query names of CITY-PACKAGE-R004.2, waits for the first `state` event of
 * `window.arboraCityHandle` and returns a proxy of the handle.
 */
// spec: CITY-PACKAGE-R004.4
import type { Page } from '@playwright/test'

export interface OpenCityOptions {
  /** The world seed every mount names (CITY-PACKAGE-R004.2); the suites mount fixtures. */
  seed: number
  scenario?: string
  speed?: 1 | 2 | 4
  time?: string
  quality?: 'low' | 'medium' | 'high' | 'auto'
  source?: 'demo' | 'host'
  /** Names other rows own (`hud`, `renderer`, `record`, `replay`), passed as given. */
  extra?: Record<string, string>
}

/** Every handle method, called in the page and resolved with its (serialisable) result. */
export type CityHandleProxy = Record<string, (...args: unknown[]) => Promise<any>>

/** The embed URL for `opts`, relative to the dev server's base URL. */
export function embedUrl(opts: OpenCityOptions): string {
  const params = new URLSearchParams()
  params.set('seed', String(opts.seed))
  if (opts.scenario !== undefined) params.set('scenario', opts.scenario)
  if (opts.speed !== undefined) params.set('speed', String(opts.speed))
  if (opts.time !== undefined) params.set('time', opts.time)
  if (opts.quality !== undefined) params.set('quality', opts.quality)
  if (opts.source !== undefined) params.set('source', opts.source)
  for (const [name, value] of Object.entries(opts.extra ?? {})) params.set(name, value)
  const query = params.toString()
  return query ? `/?${query}` : '/'
}

/**
 * Open the city and wait for its first `state` event. A refused page throws an
 * error whose message starts with the refusal code, e.g. `SCENARIO_NOT_FOUND`.
 */
export async function openCity(page: Page, opts: OpenCityOptions): Promise<CityHandleProxy> {
  await page.goto(embedUrl(opts))
  await page.waitForFunction(
    () => Boolean((window as any).arboraCityHandle) || Boolean(document.querySelector('#city > [role=alert][data-code]')),
    undefined,
    { timeout: 30_000 },
  )
  const code = await page.evaluate(() => document.querySelector('#city > [role=alert][data-code]')?.getAttribute('data-code') ?? null)
  if (code) {
    const text = await page.evaluate(() => document.querySelector('#city > [role=alert]')?.textContent ?? '')
    throw new Error(`${code}: ${text}`)
  }
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const off = (window as any).arboraCityHandle.on('state', () => {
          off()
          resolve()
        })
      }),
  )
  return new Proxy({} as CityHandleProxy, {
    get: (_target, method) => {
      if (typeof method !== 'string' || method === 'then') return undefined
      return (...args: unknown[]) =>
        page.evaluate(
          ([name, callArgs]) => {
            const handle = (window as any).arboraCityHandle
            if (typeof handle?.[name] !== 'function') throw new Error(`HANDLE_METHOD_MISSING: ${name}`)
            return handle[name](...callArgs)
          },
          [method, args] as const,
        )
    },
  })
}
