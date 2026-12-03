/**
 * Build data step: derive the shipped data files from the built engine.
 * Runs after the library and embed builds (CITY-MAPPING-R004.2,
 * CITY-SOURCE-R011.4): the coverage manifest, and the bundled scenarios with
 * their generated JSON Schema.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')

const { loadCatalog } = await import(pathToFileURL(resolve(dist, 'engine/mapping/catalog.js')).href)
const { buildCoverage } = await import(pathToFileURL(resolve(dist, 'engine/mapping/coverage.js')).href)

mkdirSync(resolve(dist, 'mapping'), { recursive: true })
writeFileSync(resolve(dist, 'mapping/coverage.json'), `${JSON.stringify(buildCoverage(loadCatalog()), null, 2)}\n`)

// spec: CITY-SOURCE-R011.4 -- validate each scenario, copy it, and write the schema from the zod schema.
const { parseScenario, ScenarioSchema } = await import(pathToFileURL(resolve(dist, 'source/scenario.js')).href)
const { z } = await import('zod')
mkdirSync(resolve(dist, 'scenarios'), { recursive: true })
for (const file of readdirSync(resolve(root, 'scenarios')).filter((f) => f.endsWith('.json') && !f.startsWith('.')).sort()) {
  const scenario = parseScenario(JSON.parse(readFileSync(resolve(root, 'scenarios', file), 'utf8')))
  if (`${scenario.id}.json` !== file) throw new Error(`scenarios/${file}: the id ${scenario.id} is not the file name`)
  writeFileSync(resolve(dist, 'scenarios', file), `${JSON.stringify(scenario, null, 2)}\n`)
}
const schema = z.toJSONSchema(ScenarioSchema, { io: 'input', unrepresentable: 'any' })
writeFileSync(resolve(dist, 'scenarios/scenario.schema.json'), `${JSON.stringify(schema, null, 2)}\n`)
