/** Browser entry for the host-backed city and the standalone demo. */
import { mountCity, type CityHandle } from '../engine/index'
import { isCitySandbox } from '../engine/core/sandbox'
import { PACKAGE_VERSION } from '../engine/runtime/version'
import { createArboraSource, createDemoSource, type CitySource, type ScenarioDocument } from '../source/index'
import { registerDevTools } from './devTools'
import { EmbedQueryError } from './errors'
import { readHost, type EmbedHost } from './host'
import { prepareDevMods } from './modsReader'
import { parseEmbedQuery, timeOfDaySeconds, type EmbedQuery } from './query'
import { startReplay } from './replayRun'
import { loadScenario } from './scenarioLoader'
import { ScenarioError } from '../source/errors'

declare global {
  interface Window {
    /** The mounted handle; set only by the development page (CITY-PACKAGE-R004.3). */
    arboraCityHandle?: CityHandle
  }
}

/** What `boot` reads from the page; a test replaces any part. */
export interface BootDeps {
  container: HTMLElement | null
  search: string
  mountCity: typeof mountCity
  readHost: () => Promise<EmbedHost | null>
  loadScenario: (ref: string) => Promise<ScenarioDocument>
  startReplay: typeof startReplay
  dev: boolean
}

/** Show one refusal in place of the city. */
function showBanner(container: HTMLElement, err: { code: string; param: string; reason: string }): void {
  const banner = document.createElement('p')
  banner.setAttribute('role', 'alert')
  banner.dataset.code = err.code
  banner.dataset.param = err.param
  banner.textContent =
    err.code === 'HOST_MISSING'
      ? 'Live city unavailable. The host did not provide an Arbora connection.'
      : err.code === 'SCENARIO_NOT_FOUND'
        ? `Scenario not found: ${err.reason}`
        : err.code === 'SCENARIO_ROLE_ABSENT'
          ? `Scenario role absent: ${err.reason}`
          : `Bad query: ${err.param}`
  container.replaceChildren(banner)
}

// spec: CITY-PACKAGE-R004.3
/** Parse the query, pick and build the source, and mount the city. Resolves to the handle, or null on a refusal. */
export async function boot(overrides: Partial<BootDeps> = {}): Promise<CityHandle | null> {
  const deps: BootDeps = {
    container: overrides.container !== undefined ? overrides.container : document.getElementById('city'),
    search: overrides.search ?? window.location.search,
    mountCity: overrides.mountCity ?? mountCity,
    readHost: overrides.readHost ?? (() => readHost()),
    loadScenario: overrides.loadScenario ?? ((ref) => loadScenario(ref)),
    startReplay: overrides.startReplay ?? startReplay,
    dev: overrides.dev ?? import.meta.env.DEV,
  }
  const container = deps.container
  if (!container) throw new Error('The embed page needs a city mount element.')

  let query: EmbedQuery
  let source: CitySource
  let host: EmbedHost | null = null
  try {
    // A malformed query refuses at once, before the host wait.
    try {
      parseEmbedQuery(deps.search, { hostPresent: true })
    } catch (err) {
      if (err instanceof EmbedQueryError && err.code === 'BAD_QUERY') throw err
    }
    const explicit = new URLSearchParams(deps.search).get('source')
    host = explicit === 'demo' ? null : await deps.readHost()
    query = parseEmbedQuery(deps.search, { hostPresent: host !== null })
    // spec: CITY-RUNTIME-R002.7 -- a replay page plays the bundle and mounts no live city.
    if (query.passthrough.replay !== undefined) {
      void deps.startReplay(query.passthrough.replay, container)
      return null
    }
    if (query.source === 'host' && host) {
      source = createArboraSource(host.transport)
    } else {
      const scenario = query.scenario ? await deps.loadScenario(query.scenario) : null
      source = createDemoSource(query.seed, { scenario })
    }
  } catch (err) {
    if (err instanceof EmbedQueryError) {
      showBanner(container, err)
      return null
    }
    if (err instanceof ScenarioError) {
      showBanner(container, { code: err.code, param: 'scenario', reason: `${err.path}: ${err.reason}` })
      return null
    }
    throw err
  }

  const demo = source.kind === 'demo'
  // spec: CITY-PACKAGE-R007.5 -- the dev page serves the three fixture mods under ?mods=1;
  // the mount loads them before the first frame (CITY-PACKAGE-R007.4).
  const devMods = query.passthrough.mods === '1' ? await prepareDevMods() : null
  const mods = devMods
    ? { dir: '/mods', packageVersion: PACKAGE_VERSION, reader: devMods.reader, rows: devMods.rows }
    : undefined
  // The local sandbox (a dev build on a loopback host, `?sandbox=1`) may start paused (CITY-CONTROL-R004.4).
  const sandbox = isCitySandbox(query.passthrough.sandbox)
  const handle = deps.mountCity(container, {
    sandbox,
    speed: sandbox && query.speed === 0 ? 0 : undefined,
    source,
    mods,
    kitBaseUrl: host?.kitBaseUrl ?? new URL('./city-kit', window.location.href).pathname,
    reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    seed: query.seed,
    quality: query.quality,
    startTime: demo ? timeOfDaySeconds(query.time) : undefined,
    // spec: CITY-RUNTIME-R002.7, CITY-PERF-R011.6
    record: query.passthrough.record === '1',
    debugView: query.passthrough.hud === 'debug',
    // spec: CITY-PERF-R007 -- F3 or `hud=perf` shows the performance HUD.
    perfView: query.passthrough.hud === 'perf',
  })
  if (demo && query.speed > 0) handle.dispatch({ type: 'setClock', action: 'speed', speed: query.speed })
  if (import.meta.env.DEV && deps.dev) {
    window.arboraCityHandle = handle
    // spec: CITY-PACKAGE-R009.5
    registerDevTools(handle)
  }
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) handle.dispose()
  })
  return handle
}

if (import.meta.env.MODE !== 'test') void boot()
