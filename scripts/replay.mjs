#!/usr/bin/env node
/**
 * `node scripts/replay.mjs <bundle>`: replay a bug report bundle offline
 * (CITY-RUNTIME-R002.4). Imports the built engine, replays the input log from
 * the boot state and compares each digest. Exit 0 when every digest matches,
 * 5 at the first divergence with its tick printed, 2 on a malformed bundle.
 */
// spec: CITY-RUNTIME-R002.4
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const path = process.argv[2]
if (!path) {
  console.error('usage: node scripts/replay.mjs <bundle>')
  process.exit(2)
}

const { parseBugReport } = await import(pathToFileURL(resolve(root, 'dist/engine/runtime/bugReport.js')).href)
const { replayBundle } = await import(pathToFileURL(resolve(root, 'dist/engine/runtime/replay.js')).href)

let bundle
try {
  bundle = parseBugReport(JSON.parse(readFileSync(path, 'utf8')))
} catch (err) {
  console.error(`REPORT_INVALID: ${err instanceof Error ? err.message : String(err)}`)
  process.exit(2)
}

const { divergedAt, compared } = replayBundle(bundle)
if (divergedAt !== null) {
  console.log(`DIVERGED at tick ${divergedAt}`)
  process.exit(5)
}
console.log(`MATCHED ${compared} digests`)
process.exit(0)
