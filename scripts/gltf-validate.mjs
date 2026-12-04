#!/usr/bin/env node
/**
 * Run the `gltf-validator` package over every GLB under a kit directory and print one JSON
 * array `{ file, errors, warnings, infos, messages }` (CITY-KIT-R011). Called by kit/validate.py.
 */
// spec: CITY-KIT-R011
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import validator from 'gltf-validator'
import { glbFiles } from './kit-build.mjs'

const dir = process.argv[2]
const out = []
for (const file of glbFiles(dir)) {
  const r = await validator.validateBytes(new Uint8Array(readFileSync(join(dir, file))))
  out.push({
    file,
    errors: r.issues.numErrors,
    warnings: r.issues.numWarnings,
    infos: r.issues.numInfos,
    messages: r.issues.messages.filter((m) => m.severity < 2).map((m) => `${m.code}: ${m.message}`),
  })
}
process.stdout.write(`${JSON.stringify(out)}\n`)
