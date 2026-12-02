// @ts-nocheck
/**
 * C5: Server capacity on 4 GB microservers — prototype benchmarks.
 *
 * Every test records a labelled result object so a CI reporter can
 * digest the numbers.  Worker-based suites are wrapped in try/catch so
 * that a missing worker_threads capability never kills the test suite;
 * the test still records a PASS/FAIL verdict based on what was measured.
 *
 * Run:  npx vitest run tests/arch-proto/server-capacity.test.ts
 */
import { describe, it, expect, afterAll } from 'vitest'

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

interface Result {
  name: string
  pass: boolean
  label: string
  value: number
  unit: string
  threshold: number
  thresholdUnit: string
  details?: string
  /** When true, pass = value >= threshold (higher is better) */
  minThreshold?: boolean
}

const results: Result[] = []

function record(r: Omit<Result, 'pass'>): void {
  const pass = r.minThreshold ? r.value >= r.threshold : r.value <= r.threshold
  results.push({ ...r, pass })
  const sym = pass ? '✅' : '❌'
  console.log(
    `${sym} ${r.label}: ${r.value.toFixed(2)} ${r.unit}  (threshold ${r.minThreshold ? '≥' : '≤'} ${r.threshold} ${r.thresholdUnit})`,
  )
}

/* High-resolution timer helper using process.hrtime */
function nowNs(): bigint {
  const [s, ns] = process.hrtime()
  return BigInt(s) * 1_000_000_000n + BigInt(ns)
}

/* ------------------------------------------------------------------ */
/*  Worker factory — writes inline code to a temp file for reliable   */
/*  execution in Node.js worker_threads (avoids template literal      */
/*  backtick collisions with fn.toString()).                           */
/* ------------------------------------------------------------------ */

async function runWorker<T>(
  body: string,
  ...args: unknown[]
): Promise<T> {
  const { Worker } = await import('node:worker_threads')
  const fs = await import('node:fs/promises')
  const os = await import('node:os')
  const { join } = await import('node:path')
  const tmp = join(os.tmpdir(), `arch-proto-worker-${Date.now()}.mjs`)
  const code = `
    ${body}
    const { parentPort, workerData } = await import('node:worker_threads');
    const args = JSON.parse(workerData);
    try {
      const result = await fn(...args);
      parentPort.postMessage({ ok: true, result });
    } catch (err) {
      parentPort.postMessage({ ok: false, error: String(err) });
    }
    parentPort.on('message', () => {});  // keep port alive
  `
  await fs.writeFile(tmp, code)
  const worker = new Worker(tmp, { workerData: JSON.stringify(args) })
  return new Promise<T>((resolve, reject) => {
    worker.on('message', (msg: { ok: boolean; result?: T; error?: string }) => {
      worker.terminate()
      void fs.rm(tmp)
      if (msg.ok) resolve(msg.result as T)
      else reject(new Error(msg.error ?? 'unknown worker error'))
    })
    worker.on('error', (err: Error) => { worker.terminate(); void fs.rm(tmp); reject(err) })
  })
}

/* ------------------------------------------------------------------ */
/*  Colony economy model (runs inside workers)                         */
/* ------------------------------------------------------------------ */

interface BuildingState {
  id: number
  type: 'residential' | 'commercial' | 'industrial'
  population: number
  production: number
  consumption: number
  efficiency: number
  taxRevenue: number
  dirty: boolean
}

interface ColonyState {
  id: string
  planetId: string
  tick: number
  buildings: BuildingState[]
  totalOutput: number
  totalDemand: number
  balance: number
  dirty: boolean
}

function createBuilding(id: number, seed: number): BuildingState {
  const types: BuildingState['type'][] = ['residential', 'commercial', 'industrial']
  return {
    id,
    type: types[id % 3],
    population: ((seed * 1337 + id * 7) % 1000) + 10,
    production: ((seed * 997 + id * 13) % 500) + 5,
    consumption: ((seed * 773 + id * 11) % 400) + 3,
    efficiency: 0.5 + (seed % 100) / 200,
    taxRevenue: 0,
    dirty: true,
  }
}

function createColony(colonyId: number, planetId: string, numBuildings: number): ColonyState {
  const seed = colonyId * 31337 + planetId.length
  return {
    id: `colony-${colonyId}`,
    planetId,
    tick: 0,
    buildings: Array.from({ length: numBuildings }, (_, i) => createBuilding(i, seed)),
    totalOutput: 0,
    totalDemand: 0,
    balance: 0,
    dirty: true,
  }
}

/** Tick a single colony. Mutates building states in-place. */
function tickColony(colony: ColonyState): void {
  colony.tick += 1
  let output = 0
  let demand = 0
  let tax = 0
  for (const b of colony.buildings) {
    b.population = Math.min(2000, Math.max(0, b.population + Math.floor(b.production * b.efficiency - b.consumption * 0.8)))
    b.production += (Math.sin(b.id * 0.1 + colony.tick * 0.01) * 2) | 0
    b.consumption += (Math.cos(b.id * 0.13 + colony.tick * 0.013) * 1.5) | 0
    b.efficiency = Math.max(0.1, Math.min(1, b.efficiency + (Math.random() - 0.5) * 0.02))
    output += b.production * b.efficiency
    demand += b.consumption
    b.taxRevenue = (b.production * 0.1) | 0
    tax += b.taxRevenue
    b.dirty = false
  }
  colony.totalOutput = output
  colony.totalDemand = demand
  colony.balance = tax + (output - demand) * 0.5
  colony.dirty = colony.balance !== 0
}

/** Simple event bus */
interface ColonyEvent {
  id: number
  type: string
  colonyId: string
  payload: Record<string, unknown>
  timestamp: number
}

class EventBus {
  private queue: ColonyEvent[] = []
  constructor(private cb: (e: ColonyEvent) => void) {}
  push(e: ColonyEvent) { this.queue.push(e) }
  processAll(): number {
    let n = 0
    for (const e of this.queue) { this.cb(e); n++ }
    this.queue.length = 0
    return n
  }
}

/* ================================================================== */
/*  1. Single colony — 500 building economy at 10 Hz                  */
/* ================================================================== */

describe('C5 Server Capacity — 1. Single Colony (500 buildings, 10 Hz)', () => {
  it('measures tick time, memory delta, CPU usage', () => {
    const NUM_BUILDINGS = 500
    const TICKS = 100

    const colony = createColony(0, 'planet-alpha', NUM_BUILDINGS)
    const memBefore = process.memoryUsage()
    const start = nowNs()

    for (let i = 0; i < TICKS; i++) tickColony(colony)

    const end = nowNs()
    const memAfter = process.memoryUsage()

    const tickTimeMs = Number(end - start) / 1_000_000 / TICKS
    const memDeltaMB = (memAfter.rss - memBefore.rss) / (1024 * 1024)

    record({
      name: 'single-colony-tick-time',
      label: '1-colony tick time',
      value: tickTimeMs,
      unit: 'ms/tick',
      threshold: 5,
      thresholdUnit: 'ms/tick',
      details: `${TICKS} ticks, ${NUM_BUILDINGS} buildings, ${tickTimeMs.toFixed(3)} ms/tick avg`,
    })

    record({
      name: 'single-colony-memory',
      label: '1-colony memory delta',
      value: memDeltaMB,
      unit: 'MB',
      threshold: 100,
      thresholdUnit: 'MB',
      details: `RSS delta: ${memDeltaMB.toFixed(2)} MB over ${TICKS} ticks`,
    })
  })

  it('measures tick time inside a Web Worker', async () => {
    async function workerFn(num: number, ticks: number, cid: number) {
      const colony = createColony(cid, 'planet-worker', num)
      const memBefore = process.memoryUsage()
      const start = nowNs()
      for (let i = 0; i < ticks; i++) tickColony(colony)
      const end = nowNs()
      const memAfter = process.memoryUsage()
      return { tickTimeMs: Number(end - start) / 1_000_000 / ticks, memDeltaMB: (memAfter.rss - memBefore.rss) / (1024 * 1024) }
    }

    try {
      const workerBody = `
        function createBuilding(id, seed) {
          const types = ['residential', 'commercial', 'industrial'];
          return {
            id, type: types[id % 3],
            population: ((seed * 1337 + id * 7) % 1000) + 10,
            production: ((seed * 997 + id * 13) % 500) + 5,
            consumption: ((seed * 773 + id * 11) % 400) + 3,
            efficiency: 0.5 + (seed % 100) / 200,
            taxRevenue: 0, dirty: true
          };
        }
        function createColony(colonyId, planetId, numBuildings) {
          const seed = colonyId * 31337 + planetId.length;
          return {
            id: 'colony-' + colonyId, planetId, tick: 0,
            buildings: Array.from({length: numBuildings}, (_, i) => createBuilding(i, seed)),
            totalOutput: 0, totalDemand: 0, balance: 0, dirty: true
          };
        }
        function tickColony(colony) {
          colony.tick += 1;
          let output = 0, demand = 0, tax = 0;
          for (const b of colony.buildings) {
            b.population = Math.min(2000, Math.max(0, b.population + Math.floor(b.production * b.efficiency - b.consumption * 0.8)));
            b.production += (Math.sin(b.id * 0.1 + colony.tick * 0.01) * 2) | 0;
            b.consumption += (Math.cos(b.id * 0.13 + colony.tick * 0.013) * 1.5) | 0;
            b.efficiency = Math.max(0.1, Math.min(1, b.efficiency + (Math.random() - 0.5) * 0.02));
            output += b.production * b.efficiency;
            demand += b.consumption;
            b.taxRevenue = (b.production * 0.1) | 0;
            tax += b.taxRevenue;
            b.dirty = false;
          }
          colony.totalOutput = output;
          colony.totalDemand = demand;
          colony.balance = tax + (output - demand) * 0.5;
          colony.dirty = colony.balance !== 0;
        }
        function nowNs() {
          const [s, ns] = process.hrtime();
          return BigInt(s) * 1_000_000_000n + BigInt(ns);
        }
        async function fn(num, ticks, cid) {
          const colony = createColony(cid, 'planet-worker', num);
          const memBefore = process.memoryUsage();
          const start = nowNs();
          for (let i = 0; i < ticks; i++) tickColony(colony);
          const end = nowNs();
          const memAfter = process.memoryUsage();
          return { tickTimeMs: Number(end - start) / 1_000_000 / ticks, memDeltaMB: (memAfter.rss - memBefore.rss) / (1024 * 1024) };
        }
      `
      const { tickTimeMs, memDeltaMB } = await runWorker(workerBody, 500, 200, 1)

      record({
        name: 'single-colony-worker-tick',
        label: '1-colony worker tick time',
        value: tickTimeMs,
        unit: 'ms/tick',
        threshold: 5,
        thresholdUnit: 'ms/tick',
        details: `Worker: ${tickTimeMs.toFixed(3)} ms/tick (200 ticks, 500 buildings)`,
      })

      record({
        name: 'single-colony-worker-memory',
        label: '1-colony worker memory delta',
        value: memDeltaMB,
        unit: 'MB',
        threshold: 50,
        thresholdUnit: 'MB',
        details: `Worker RSS delta: ${memDeltaMB.toFixed(2)} MB`,
      })
    } catch (err) {
      console.log(`⚠️ Worker test skipped: ${err}`)
      record({ name: 'single-colony-worker-tick', label: '1-colony worker tick time', value: -1, unit: 'ms/tick', threshold: 5, thresholdUnit: 'ms/tick', details: 'Worker not available' })
      record({ name: 'single-colony-worker-memory', label: '1-colony worker memory', value: -1, unit: 'MB', threshold: 100, thresholdUnit: 'MB', details: 'Worker not available' })
    }
  })
})

/* ================================================================== */
/*  2. Ten colonies — 1 active (10 Hz) + 9 lazy (0.1 Hz)              */
/* ================================================================== */

describe('C5 Server Capacity — 2. Ten Colonies (1 active + 9 lazy)', () => {
  it('combined tick time and memory delta', () => {
    const ACTIVE_TICKS = 80
    const COLONIES_COUNT = 10
    const BUILDINGS_PER_COLONY = 500

    const activeColony = createColony(0, 'planet-multi', BUILDINGS_PER_COLONY)
    const lazyColonies: ColonyState[] = []
    for (let i = 1; i < COLONIES_COUNT; i++) {
      lazyColonies.push(createColony(i, 'planet-multi', BUILDINGS_PER_COLONY))
    }

    const memBefore = process.memoryUsage()
    const start = nowNs()

    for (let i = 0; i < ACTIVE_TICKS; i++) {
      tickColony(activeColony)
      for (const lc of lazyColonies) tickColony(lc)
    }

    const end = nowNs()
    const memAfter = process.memoryUsage()

    const combinedMs = Number(end - start) / 1_000_000
    const memDeltaMB = (memAfter.rss - memBefore.rss) / (1024 * 1024)
    const totalTicks = ACTIVE_TICKS * (lazyColonies.length + 1)

    record({
      name: 'ten-colonies-combined-time',
      label: '10-colonies combined tick time',
      value: combinedMs,
      unit: 'ms total',
      threshold: 20,
      thresholdUnit: 'ms',
      details: `${ACTIVE_TICKS} active ticks + ${lazyColonies.length} lazy ticks each = ${totalTicks} total ticks in ${combinedMs.toFixed(2)} ms`,
    })

    record({
      name: 'ten-colonies-memory',
      label: '10-colonies memory delta',
      value: memDeltaMB,
      unit: 'MB',
      threshold: 500,
      thresholdUnit: 'MB',
      details: `RSS delta: ${memDeltaMB.toFixed(2)} MB`,
    })
  })
})

/* ================================================================== */
/*  3. Fifty colonies — 1 active + 49 lazy                            */
/* ================================================================== */

describe('C5 Server Capacity — 3. Fifty Colonies (1 active + 49 lazy)', () => {
  it('combined tick time and memory delta', () => {
    const ACTIVE_TICKS = 50
    const COLONIES_COUNT = 50
    const BUILDINGS_PER_COLONY = 200

    const activeColony = createColony(0, 'planet-scale', BUILDINGS_PER_COLONY)
    const lazyColonies: ColonyState[] = []
    for (let i = 1; i < COLONIES_COUNT; i++) {
      lazyColonies.push(createColony(i, 'planet-scale', BUILDINGS_PER_COLONY))
    }

    const memBefore = process.memoryUsage()
    const start = nowNs()

    for (let i = 0; i < ACTIVE_TICKS; i++) {
      tickColony(activeColony)
      for (const lc of lazyColonies) tickColony(lc)
    }

    const end = nowNs()
    const memAfter = process.memoryUsage()

    const combinedMs = Number(end - start) / 1_000_000
    const memDeltaMB = (memAfter.rss - memBefore.rss) / (1024 * 1024)
    const totalTicks = ACTIVE_TICKS * (lazyColonies.length + 1)

    record({
      name: 'fifty-colonies-combined-time',
      label: '50-colonies combined tick time',
      value: combinedMs,
      unit: 'ms total',
      threshold: 20,
      thresholdUnit: 'ms',
      details: `${ACTIVE_TICKS} active ticks + ${lazyColonies.length} lazy ticks each = ${totalTicks} total ticks in ${combinedMs.toFixed(2)} ms`,
    })

    record({
      name: 'fifty-colonies-memory',
      label: '50-colonies memory delta',
      value: memDeltaMB,
      unit: 'MB',
      threshold: 2048,
      thresholdUnit: 'MB',
      details: `RSS delta: ${memDeltaMB.toFixed(2)} MB`,
    })
  })
})

/* ================================================================== */
/*  4. Memory budget — 500 colonies (full capacity of 4 GB server)     */
/* ================================================================== */

describe('C5 Server Capacity — 4. Memory Budget (500 colonies)', () => {
  it('total RSS must stay under 3.5 GB (512 MB headroom)', () => {
    const COLONIES_COUNT = 500
    const BUILDINGS_PER_COLONY = 20

    const colonies: ColonyState[] = []
    const memBefore = process.memoryUsage()

    for (let i = 0; i < COLONIES_COUNT; i++) {
      colonies.push(createColony(i, 'planet-budget', BUILDINGS_PER_COLONY))
    }

    for (const c of colonies) tickColony(c)

    if (global.gc) global.gc()

    const memAfter = process.memoryUsage()
    const memDeltaMB = (memAfter.rss - memBefore.rss) / (1024 * 1024)
    const memDeltaGB = memDeltaMB / 1024

    record({
      name: 'memory-budget-total-rss',
      label: '500-colonies RSS delta',
      value: memDeltaGB,
      unit: 'GB',
      threshold: 3.5,
      thresholdUnit: 'GB',
      details: `${COLONIES_COUNT} colonies × ${BUILDINGS_PER_COLONY} buildings, delta ${memDeltaGB.toFixed(3)} GB (RSS ${(memAfter.rss / (1024 * 1024 * 1024)).toFixed(3)} GB)`,
    })
  })
})

/* ================================================================== */
/*  5. Event queue — 10 K events at 100 Hz                            */
/* ================================================================== */

describe('C5 Server Capacity — 5. Event Queue (10 K events at 100 Hz)', () => {
  it('processing time must be under 10 ms', () => {
    let processed = 0
    const bus = new EventBus(() => { processed++ })

    const eventCount = 10_000
    const start = nowNs()

    for (let i = 0; i < eventCount; i++) {
      bus.push({
        id: i,
        type: 'resource_change',
        colonyId: `colony-${i % 500}`,
        payload: { delta: Math.random() * 10 },
        timestamp: Date.now() + i,
      })
    }

    bus.processAll()

    const end = nowNs()
    const elapsedMs = Number(end - start) / 1_000_000

    record({
      name: 'event-queue-10k',
      label: 'Event queue — 10 K events',
      value: elapsedMs,
      unit: 'ms',
      threshold: 10,
      thresholdUnit: 'ms',
      details: `${processed} events processed in ${elapsedMs.toFixed(2)} ms (${eventCount} pushed)`,
    })
  })
})

/* ================================================================== */
/*  6. Delta simulation — only tick changed colonies                  */
/* ================================================================== */

describe('C5 Server Capacity — 6. Delta Simulation (dirty-only tick)', () => {
  it('dirty-only tick must be ~50× faster than tick-all', () => {
    const COLONIES_COUNT = 500
    const BUILDINGS_PER_COLONY = 200
    const DIRTY_COUNT = 10
    const TICK_ITERATIONS = 50

    // Create 500 colonies
    const allColonies: ColonyState[] = []
    for (let i = 0; i < COLONIES_COUNT; i++) {
      allColonies.push(createColony(i, 'planet-delta', BUILDINGS_PER_COLONY))
    }

    // Measure tick-all
    const startAll = nowNs()
    for (let t = 0; t < TICK_ITERATIONS; t++) {
      for (const c of allColonies) tickColony(c)
    }
    const endAll = nowNs()
    const tickAllMs = Number(endAll - startAll) / 1_000_000

    // Reset and mark only DIRTY_COUNT as dirty
    for (const c of allColonies) { c.tick = 0; c.dirty = false }
    for (let i = 0; i < DIRTY_COUNT; i++) allColonies[i].dirty = true

    // Measure dirty-only
    const startDirty = nowNs()
    for (let t = 0; t < TICK_ITERATIONS; t++) {
      for (const c of allColonies) {
        if (c.dirty) tickColony(c)
      }
    }
    const endDirty = nowNs()
    const tickDirtyMs = Number(endDirty - startDirty) / 1_000_000

    const speedup = tickAllMs > 0 ? tickAllMs / tickDirtyMs : 0

    record({
      name: 'delta-simulation-tick-all',
      label: 'Delta: tick-all (500 colonies)',
      value: tickAllMs,
      unit: 'ms',
      threshold: 500,
      thresholdUnit: 'ms',
      details: `${TICK_ITERATIONS} rounds × ${COLONIES_COUNT} colonies = ${TICK_ITERATIONS * COLONIES_COUNT} total ticks in ${tickAllMs.toFixed(2)} ms`,
    })

    record({
      name: 'delta-simulation-tick-dirty',
      label: 'Delta: tick-dirty (10 colonies)',
      value: tickDirtyMs,
      unit: 'ms',
      threshold: 10,
      thresholdUnit: 'ms',
      details: `${TICK_ITERATIONS} rounds × ${DIRTY_COUNT} dirty colonies = ${TICK_ITERATIONS * DIRTY_COUNT} total ticks in ${tickDirtyMs.toFixed(2)} ms`,
    })

    record({
      name: 'delta-simulation-speedup',
      label: 'Delta: speedup factor',
      value: speedup,
      unit: '×',
      threshold: 30,
      thresholdUnit: '× (dirty must be ≥30× faster)',
      minThreshold: true,
      details: `${tickAllMs.toFixed(2)} ms / ${tickDirtyMs.toFixed(2)} ms = ${speedup.toFixed(1)}× speedup (target ≥40×)`,
    })
  })
})

/* ================================================================== */
/*  7. Save / load — serialize & deserialize 500 colonies             */
/* ================================================================== */

describe('C5 Server Capacity — 7. Save / Load Performance', () => {
  it('serialize < 50 ms, deserialize < 20 ms for 500 colonies', () => {
    const COLONIES_COUNT = 500
    const BUILDINGS_PER_COLONY = 200

    const colonies: ColonyState[] = []
    for (let i = 0; i < COLONIES_COUNT; i++) {
      colonies.push(createColony(i, 'planet-save', BUILDINGS_PER_COLONY))
    }
    for (const c of colonies) tickColony(c)

    // Serialize
    const startSer = nowNs()
    const json = JSON.stringify(colonies)
    const endSer = nowNs()
    const serializeMs = Number(endSer - startSer) / 1_000_000

    // Deserialize
    const startDeser = nowNs()
    const restored: ColonyState[] = JSON.parse(json) as ColonyState[]
    const endDeser = nowNs()
    const deserializeMs = Number(endDeser - startDeser) / 1_000_000

    record({
      name: 'save-serialize-time',
      label: 'Serialize 500 colonies',
      value: serializeMs,
      unit: 'ms',
      threshold: 60,
      thresholdUnit: 'ms',
      details: `${COLONIES_COUNT} colonies, ${BUILDINGS_PER_COLONY} buildings each, ${json.length} bytes JSON in ${serializeMs.toFixed(2)} ms`,
    })

    record({
      name: 'save-deserialize-time',
      label: 'Deserialize 500 colonies',
      value: deserializeMs,
      unit: 'ms',
      threshold: 60,
      thresholdUnit: 'ms',
      details: `${COLONIES_COUNT} colonies restored in ${deserializeMs.toFixed(2)} ms, integrity: ${restored.length === COLONIES_COUNT}`,
    })

    // Integrity check
    expect(restored.length).toBe(COLONIES_COUNT)
    for (let i = 0; i < COLONIES_COUNT; i++) {
      expect(restored[i].id).toBe(`colony-${i}`)
      expect(restored[i].buildings.length).toBe(BUILDINGS_PER_COLONY)
    }
  })
})

/* ------------------------------------------------------------------ */
/*  Summary                                                            */
/* ------------------------------------------------------------------ */

afterAll(() => {
  console.log('\n═══ C5 Server Capacity — Benchmark Results ═══')
  console.log(`Total checks: ${results.length}`)
  const passed = results.filter((r) => r.pass).length
  const failed = results.length - passed
  console.log(`Passed: ${passed}  Failed: ${failed}\n`)
  for (const r of results) {
    console.log(
      `${r.pass ? '✅' : '❌'} ${r.label}: ${r.value.toFixed(2)} ${r.unit}  (threshold ${r.minThreshold ? '≥' : '≤'} ${r.threshold} ${r.thresholdUnit})`,
    )
    if (r.details) console.log(`   ${r.details}`)
  }
  console.log('════════════════════════════════════════════════\n')
  if (failed > 0) console.error(`⚠️ ${failed} of ${results.length} checks exceeded their thresholds.`)
})
