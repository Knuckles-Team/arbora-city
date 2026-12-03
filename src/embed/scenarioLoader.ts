/**
 * @file scenarioLoader.ts
 * @description `loadScenario`: fetch a scenario document for the demo source
 * (CITY-PACKAGE-R004.3). `src/embed/` is outside the network-free rule, so the
 * page fetches `scenarios/<id>.json` and the source receives the parsed
 * document; the source holds no network code.
 */
import type { ScenarioDocument } from '../source/demo/index'
import { EmbedQueryError } from './errors'

// spec: CITY-PACKAGE-R004.3
/** The 14 bundled scenario ids of CITY-SOURCE-R011.3. */
export const BUNDLED_SCENARIO_IDS = [
  'quiet-day',
  'tool-calls',
  'runs',
  'admission',
  'outage',
  'deploy',
  'security',
  'evolution',
  'a2a',
  'sandbox-run',
  'machines',
  'work-and-ingest',
  'decisions-and-queries',
  'visitors',
] as const

/** The same-origin URL of a scenario reference: a bundled id or a path under `scenarios/`. */
export function scenarioUrl(ref: string, base: string): string {
  const path = ref.includes('/') ? ref.replace(/^\//, '') : `scenarios/${ref}.json`
  const url = new URL(path, base)
  if (url.origin !== new URL(base).origin) throw new EmbedQueryError('BAD_QUERY', 'scenario', 'not same-origin')
  return url.href
}

/**
 * The document shape check until the full `parseScenario` of CITY-SOURCE-R011.1
 * lands: a version 1 object with an id, a duration and a step list.
 */
function checkDocument(json: unknown): ScenarioDocument {
  const doc = json as Partial<ScenarioDocument> | null
  if (
    !doc ||
    typeof doc !== 'object' ||
    doc.version !== 1 ||
    typeof doc.id !== 'string' ||
    !/^[a-z0-9-]{1,48}$/.test(doc.id) ||
    typeof doc.duration_s !== 'number' ||
    !Array.isArray(doc.steps)
  ) {
    throw new EmbedQueryError('BAD_QUERY', 'scenario', 'the file is not a version 1 scenario document')
  }
  return doc as ScenarioDocument
}

/** Fetch and parse a scenario. A missing file refuses `SCENARIO_NOT_FOUND`. */
export async function loadScenario(
  ref: string,
  fetchImpl: typeof fetch = fetch,
  base: string = document.baseURI,
): Promise<ScenarioDocument> {
  let response: Response
  try {
    response = await fetchImpl(scenarioUrl(ref, base))
  } catch {
    throw new EmbedQueryError('SCENARIO_NOT_FOUND', 'scenario', `${ref} could not be read`)
  }
  if (!response.ok) throw new EmbedQueryError('SCENARIO_NOT_FOUND', 'scenario', `${ref} is not a scenario`)
  let json: unknown
  try {
    json = await response.json()
  } catch {
    // The dev server answers an unknown path with the page itself.
    throw new EmbedQueryError('SCENARIO_NOT_FOUND', 'scenario', `${ref} is not a scenario`)
  }
  return checkDocument(json)
}
