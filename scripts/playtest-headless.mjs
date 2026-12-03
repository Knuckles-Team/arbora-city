import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { createServer } from 'vite'

const { values } = parseArgs({
  options: {
    seed: { type: 'string', default: '42' },
    ticks: { type: 'string', default: '240' },
    actions: { type: 'string' },
    settlement: { type: 'boolean' },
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

function recordedActions(raw) {
  if (!Array.isArray(raw)) throw new TypeError('The actions file needs an array of recorded actions.')
  for (const action of raw) {
    if (!action || !['dispatch', 'onboard', 'approve'].includes(action.kind) ||
      !Number.isFinite(action.ts) || action.ts < 0 ||
      (action.target !== undefined && typeof action.target !== 'string')) {
      throw new TypeError('Actions require a valid kind, absolute game timestamp and optional target.')
    }
  }
  return raw
}

async function run() {
  const seed = integer(values.seed, 'Seed', 0, 0xffffffff)
  const ticks = integer(values.ticks, 'Ticks', 1, 17_280)
  const actions = values.actions ? recordedActions(JSON.parse(await readFile(values.actions, 'utf8'))) : []
  const gameSecondsPerTick = 5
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
    if (values.settlement) {
      if (values.governor !== 'neural' && values.governor !== 'rules') throw new Error('Governor must be neural or rules.')
      const { generateStarterSystem } = await vite.ssrLoadModule('/src/engine/planet/starter-world.ts')
      const { createSettlement, recommendSettlement } = await vite.ssrLoadModule('/src/engine/planet/settlement.ts')
      const { tickSettlementEconomy } = await vite.ssrLoadModule('/src/engine/planet/settlement-economy.ts')
      const world = generateStarterSystem(seed)
      const location = recommendSettlement(world, 'inland')
      if (!location) throw new Error('No valid inland site for this seed.')
      const record = createSettlement(world, location)
      const started = performance.now()
      for (let i = 0; i < ticks; i++) record.economy = tickSettlementEconomy(record.economy, values.governor)
      const elapsedMs = performance.now() - started
      process.stdout.write(`${JSON.stringify({ seed, governor: values.governor, elapsedMs, settlement: record })}\n`)
      return
    }
    const { replayRun } = await vite.ssrLoadModule('/src/engine/core/replay.ts')
    const { getTreasury, getDistricts } = await vite.ssrLoadModule('/src/engine/core/economy.ts')
    const result = replayRun(actions, {
      seed,
      durationGameS: ticks * gameSecondsPerTick,
      dtGame: gameSecondsPerTick,
    })
    const actionSummary = {
      seed,
      ticks,
      gameSecondsPerTick,
      finalGameSeconds: result.finalAbsGameS,
      day: result.finalDay,
      clock: result.finalClock,
      eventCount: result.events.length,
      treasury: getTreasury(),
      districts: getDistricts().map(({ id, balance, taxRevenue, grossIncome, expenses, population, inventory }) => ({
        id, balance, taxRevenue, grossIncome, expenses, population, inventory,
      })),
    }
    process.stdout.write(`${JSON.stringify(actionSummary)}\n`)
  } finally {
    await vite.close()
  }
}

run().catch(error => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
})
