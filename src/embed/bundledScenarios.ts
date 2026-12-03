/**
 * @file bundledScenarios.ts
 * @description The bundled scenario ids (CITY-SOURCE-R011.3), in a module with
 * no imports, so the browser suites read them without loading the engine.
 */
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
