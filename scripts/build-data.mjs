/**
 * Build data step: derive the shipped data files from the built engine.
 * Runs after the library and embed builds (CITY-MAPPING-R004.2).
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')

const { loadCatalog } = await import(pathToFileURL(resolve(dist, 'engine/mapping/catalog.js')).href)
const { buildCoverage } = await import(pathToFileURL(resolve(dist, 'engine/mapping/coverage.js')).href)

mkdirSync(resolve(dist, 'mapping'), { recursive: true })
writeFileSync(resolve(dist, 'mapping/coverage.json'), `${JSON.stringify(buildCoverage(loadCatalog()), null, 2)}\n`)
