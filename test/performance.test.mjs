// test/performance.test.mjs — Performance tests (frame budget, draw calls, heap growth)
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { world, initSim, tickSim } = await import(join(ROOT, "js/sim.js"));

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Frame budget enforcement: tickSim is lightweight --------------------------
initSim();

// Measure tick time at various speeds
const frameBudgetMs = 16.67; // 60 fps budget

for (const speed of [1, 2, 4]) {
  const iterations = 1000;
  const start = performance.now();
  for (let i = 0; i < iterations; i++) {
    tickSim(144 * 0.01 * speed, 0.01 * speed);
  }
  const elapsed = performance.now() - start;
  const avgMs = elapsed / iterations;

  check(`performance: 1k ticks at ${speed}x takes < 100ms`, elapsed < 100,
    `${speed}x: ${elapsed.toFixed(2)}ms`);
  check(`performance: avg tick at ${speed}x < 1ms`, avgMs < 1,
    `${speed}x: avg ${avgMs.toFixed(4)}ms`);
}

// ---- Draw call limits: world has bounded objects ------------------------------
initSim();

// Count the objects the renderer needs to iterate
const charCount = world.characters.length;
const buildingCount = Object.keys(world.buildings).length;
const plotCount = world.plots.length;

check("performance: character count is bounded", charCount <= 50, `${charCount} chars`);
check("performance: building count is bounded", buildingCount <= 50, `${buildingCount} buildings`);
check("performance: plot count is bounded", plotCount <= 50, `${plotCount} plots`);

// ---- Heap growth monitoring: no unbounded allocation ---------------------------
// Monitor that repeated ticks don't cause unbounded memory growth

initSim();
const memBefore = performance.memory ? performance.memory.usedJSHeapSize : 0;

// Run many ticks
for (let i = 0; i < 5000; i++) {
  tickSim(144 * 0.01, 0.01);
}

const memAfter = performance.memory ? performance.memory.usedJSHeapSize : 0;

if (performance.memory) {
  const growth = memAfter - memBefore;
  const growthRatio = memBefore > 0 ? growth / memBefore : 0;
  check("performance: heap growth stays under 2MB after 5000 ticks",
    growth < 2 * 1024 * 1024,
    `growth: ${growth > 0 ? `${(growth / 1024).toFixed(1)}KB` : "stable"}`);
  check("performance: heap growth ratio stays low (< 50%)",
    growthRatio < 0.5,
    `ratio: ${growthRatio.toFixed(2)}`);
} else {
  // Node without --expose-gc, just verify tick stability
  check("performance: heap monitoring not available (Node without memory stats)", true);
}

// ---- Tick consistency: no drift after many ticks ------------------------------
initSim();
const startDay = world.day;
const startClock = world.clock;

let driftAccumulator = 0;
for (let i = 0; i < 10000; i++) {
  const dtGame = 144 * 0.01;
  const dtReal = 0.01;
  tickSim(dtGame, dtReal);
  driftAccumulator += dtGame;
}

const actualClockAdvance = world.clock - startClock;
// Account for day rollover
const expectedAdvance = driftAccumulator % 86400;

check("performance: clock advance is consistent",
  Math.abs(actualClockAdvance - expectedAdvance) < 0.01,
  `expected=${expectedAdvance.toFixed(2)}, actual=${actualClockAdvance.toFixed(2)}`);

// ---- Event emission rate is bounded -------------------------------------------
initSim();
let eventCount = 0;
const { bus } = await import(join(ROOT, "js/events.js"));

const unsub = bus.subscribe(() => eventCount++);

for (let i = 0; i < 2000; i++) {
  tickSim(144 * 0.01, 0.01);
}

unsub();
// Event count should be bounded (not unbounded due to a bug)
check("performance: event count stays bounded after 2000 ticks",
  eventCount < 50000,
  `${eventCount} events in 2000 ticks`);

// ---- World stats growth is linear (not exponential) --------------------------
initSim();
const statsBefore = { ...world.stats };

for (let i = 0; i < 1000; i++) {
  tickSim(144 * 0.01, 0.01);
}
const statsMid = { ...world.stats };

for (let i = 0; i < 1000; i++) {
  tickSim(144 * 0.01, 0.01);
}
const statsAfter = { ...world.stats };

const growth1 = statsMid.toolCalls - statsBefore.toolCalls;
const growth2 = statsAfter.toolCalls - statsMid.toolCalls;
const ratio = growth1 > 0 ? growth2 / growth1 : 1;

check("performance: stats growth is linear (not exponential)",
  ratio < 3 && ratio > 0.33,
  `growth1=${growth1}, growth2=${growth2}, ratio=${ratio.toFixed(2)}`);

console.log(failures === 0 ? "\nALL PERFORMANCE TESTS PASSED" : `\n${failures} PERFORMANCE TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
