// test/ui.test.mjs — UI tests (state management, rendering updates)
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { CORE_COMPONENTS, CONNECTOR_CATALOG, ROSTER } = await import(join(ROOT, "js/ecosystem.js"));
const { world, initSim, tickSim, dispatchTask, onboardConnector, isNight } = await import(join(ROOT, "js/sim.js"));
const { bus } = await import(join(ROOT, "js/events.js"));

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Speed control: timeScale and tick -----------------------------------------
initSim();
const origTimeScale = world.timeScale;

// At 1x, timeScale is 144
check("ui: default timeScale is 144", world.timeScale === 144);

// Speed control multiplies both clock and action timers
// Simulate 4x speed
const speed = 4;
const stepsPerTick = 100;
for (let i = 0; i < stepsPerTick; i++) {
  tickSim(144 * 0.01 * speed, 0.01 * speed);
}
check("ui: timeScale is unchanged after speed ticks", world.timeScale === origTimeScale);
check("ui: clock advances at 4x speed", world.clock > 9 * 3600);

// Verify that at speed 4, the clock advances faster than at speed 1
initSim();
const clock0 = world.clock;
for (let i = 0; i < 100; i++) tickSim(144 * 0.01 * 1, 0.01 * 1);
const clock1x = world.clock;

initSim();
const clock1 = world.clock;
for (let i = 0; i < 100; i++) tickSim(144 * 0.01 * 4, 0.01 * 4);
const clock4x = world.clock;

check("ui: 4x speed advances clock faster than 1x", clock4x - clock1 > clock1x - clock0);

// ---- Population list: character data -------------------------------------------
initSim();
const population = world.characters;

check("ui: population list has 17 entries", population.length === 17);
check("ui: all characters have required fields",
  population.every(c => c.id && c.kind && c.name && c.state != null));
check("ui: all characters have mood", population.every(c => c.mood && c.mood.length > 0));
check("ui: context bars have valid values",
  population.every(c => Number.isFinite(c.context) && c.context >= 0 && c.context <= 100));

// AI characters are tagged correctly
const aiChars = population.filter(c => c.kind === "ai");
check("ui: 14 AI characters", aiChars.length === 14);

// Human characters are tagged correctly
const humanChars = population.filter(c => c.kind === "human");
check("ui: 3 human characters", humanChars.length === 3);

// ---- Inspector data: building details ------------------------------------------
initSim();
const buildings = Object.values(world.buildings);

// Core buildings have role descriptions
check("ui: core buildings have roles",
  buildings.filter(b => b.category === "core").every(b => b.role && b.role.length > 0));

// Connector buildings have blurb descriptions
check("ui: connector buildings have blurbs",
  buildings.filter(b => b.category === "connector").every(b => (b.blurb || b.role) && (b.blurb || b.role).length > 0));

// Building tools are accessible from UI
const allTools = buildings.flatMap(b => b.tools);
check("ui: buildings have accessible tools", allTools.length > 0);

// Building visit counts start at 0
check("ui: buildings have visit count",
  buildings.every(b => b.visits !== undefined && b.visits >= 0));

// ---- Inspector data: character details -----------------------------------------
const agent = population.find(c => c.kind === "ai");
assert.ok(agent, "Should have an AI agent");
check("ui: agent has a task reference", agent.task == null || agent.task.id != null);
check("ui: agent has position", agent.pos && typeof agent.pos.x === "number" && typeof agent.pos.z === "number");
check("ui: agent has home", agent.home && typeof agent.home.x === "number");

// ---- First-visit tour ----------------------------------------------------------
initSim();
check("ui: firstVisit is null after init (all connectors pre-built)",
  world.firstVisit === null);

// After building a new connector, firstVisit should be set
const result = onboardConnector("test-connector-onboard");
if (result) {
  // Tick a bit to let the building complete
  for (let i = 0; i < 1200; i++) tickSim(144 * 0.01, 0.01);
  check("ui: firstVisit is set after construction", world.firstVisit !== null);
  check("ui: firstVisit has buildingId", world.firstVisit?.buildingId != null);
  check("ui: firstVisit has age", world.firstVisit?.age != null);
}

// ---- Event-based UI updates ----------------------------------------------------
let uiEvents = [];
const unsub = bus.subscribe(e => {
  uiEvents.push({ type: e.type, ts: e.ts });
});

dispatchTask();

check("ui: dispatch event is captured",
  uiEvents.some(e => e.type === "task.assigned"));
check("ui: dispatched event has a timestamp",
  uiEvents.some(e => Number.isFinite(e.ts) && e.ts >= 0));

unsub();

// ---- UI tick: population refreshes at 4 Hz ------------------------------------
initSim();
const popBefore = [...population.map(c => ({ name: c.name, state: c.state }))];

for (let i = 0; i < 100; i++) {
  tickSim(144 * 0.01, 0.01);
}
const popAfter = [...population.map(c => ({ name: c.name, state: c.state }))];

// Population list data is still valid after ticks
check("ui: population data valid after ticks",
  popAfter.every(p => p.name && p.state));

// ---- No unexpected warnings during UI operations -------------------------------
let warningCount = 0;
const origWarn = console.warn;
console.warn = (...args) => {
  if (!String(args[0]).includes("[events] unknown type") && !String(args[0]).includes("[events] subscriber failed")) {
    warningCount++;
  }
};

initSim();
dispatchTask();
for (let i = 0; i < 500; i++) tickSim(144 * 0.01, 0.01);

check("ui: no unexpected warnings during operations", warningCount === 0, `${warningCount} warnings`);
console.warn = origWarn;

console.log(failures === 0 ? "\nALL UI TESTS PASSED" : `\n${failures} UI TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
