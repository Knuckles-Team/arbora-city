import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { createServer } from 'vite'

const { values } = parseArgs({
  options: {
    // Accepted for the documented commands; the settlement is the only mode.
    settlement: { type: 'boolean' },
    seed: { type: 'string', default: '42' },
    ticks: { type: 'string', default: '240' },
    terrain: { type: 'string', default: 'starter-v1' },
    governor: { type: 'string', default: 'neural' },
  },
})

function integer(value, label, min, max) {
  const number = Number(value)
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(number) || number < min || number > max) {
    throw new RangeError(`${label} must be an integer from ${min} to ${max}.`)
  }
  return number
}

async function run() {
  const seed = integer(values.seed, 'Seed', 0, 0xffffffff)
  const ticks = integer(values.ticks, 'Ticks', 1, 17_280)
  const vite = await createServer({
    configFile: false,
    cacheDir: 'node_modules/.vite-headless',
    optimizeDeps: { noDiscovery: true },
    logLevel: 'silent',
    root: fileURLToPath(new URL('..', import.meta.url)),
    server: { middlewareMode: true, ws: false, watch: null },
    appType: 'custom',
  })

  try {
    if (values.governor !== 'neural' && values.governor !== 'rules') throw new Error('Governor must be neural or rules.')
    const { generateStarterSystem } = await vite.ssrLoadModule('/src/engine/planet/starter-world.ts')
    const { createSettlement, recommendSettlement } = await vite.ssrLoadModule('/src/engine/planet/settlement.ts')
    const { tickSettlementEconomy } = await vite.ssrLoadModule('/src/engine/planet/settlement-economy.ts')
    let elevation
    if (values.terrain === 'rust-v1') {
      const { loadNativeElevation } = await vite.ssrLoadModule('/src/engine/planet/native-terrain.ts')
      const modulePath = new URL('../public/planet-engine/terrain-v1.wasm', import.meta.url)
      const bytes = await readFile(modulePath).catch(error => {
        if (error.code === 'ENOENT') throw new Error('Build the Rust terrain module with pnpm run planet:build.')
        throw error
      })
      elevation = await loadNativeElevation(new Uint8Array(bytes).buffer)
    } else if (values.terrain !== 'starter-v1') {
      throw new Error('Choose starter-v1 or rust-v1 terrain.')
    }
    const world = generateStarterSystem(seed, 0, elevation)
    const location = recommendSettlement(world, 'inland')
    if (!location) throw new Error('No valid inland site for this seed.')
    const record = createSettlement(world, location)
    const started = performance.now()
    for (let i = 0; i < ticks; i++) record.economy = tickSettlementEconomy(record.economy, values.governor)
    const elapsedMs = performance.now() - started
    process.stdout.write(`${JSON.stringify({ seed, terrain: values.terrain, governor: values.governor, elapsedMs, settlement: record })}\n`)
  } finally {
    await vite.close()
  }
}

run().catch(error => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
})
