import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const directory = new URL('../planet-engine/', import.meta.url)
execFileSync('cargo', ['build', '--locked', '--release', '--target', 'wasm32-unknown-unknown', '--target-dir', 'target'], {
  cwd: fileURLToPath(directory),
  stdio: 'inherit',
})
const output = new URL('../public/planet-engine/', import.meta.url)
mkdirSync(output, { recursive: true })
copyFileSync(new URL('target/wasm32-unknown-unknown/release/arbora_planet.wasm', directory), new URL('terrain-v1.wasm', output))
copyFileSync(new URL('../THIRD_PARTY_NOTICES.md', import.meta.url), new URL('THIRD_PARTY_NOTICES.md', output))
