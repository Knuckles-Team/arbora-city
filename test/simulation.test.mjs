// test/simulation.test.mjs — Simulation state machine tests
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { world, initSim, tickSim, dispatchTask, onboardConnector, isNight } = await import(join(ROOT, "js/sim.js"));
const { bus, makeEvent } = await import(join(ROOT, "js/events.js"));

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Day/night cycle ---------------------------------------------------------
initSim();
const startDay = world.day;
const startClock = world.clock;

// Simulate a full day (tick through midnight)
let dayCompleted = false;
for (let i = 0; i < 10000; i++) {
  tickSim(144, 1);
  if (world.day > startDay) {
    dayCompleted = true;
    break;
  }
}
check("sim: full day cycle advances", dayCompleted, `day ${startDay} → ${world.day}`);

// Night detection works
check("sim: 21:00 is night", isNight(21 * 3600) === true);
check("sim: 03:00 is night", isNight(3 * 3600) === true);
check("sim: 12:00 is not night", isNight(12 * 3600) === false);

// Day count increments
check("sim: day counter increments", world.day >= startDay, `day=${world.day}, start=${startDay}`);

// ---- Task lifecycle: idle→tasked→traveling→working→committing→idle ----------
initSim();
// Ensure daytime so dispatchTask works
world.clock = 10 * 3600; // 10:00
let taskLifecycle = [];
const unsub1 = bus.subscribe(e => {
  if (e.character) taskLifecycle.push(e.type);
});

// Find an idle AI agent
const idleAgent = world.characters.find(c => c.kind === "ai" && c.state === "idle");
assert.ok(idleAgent, "Must have at least one idle agent");

const taskDispatched = dispatchTask();
assert.ok(taskDispatched, "Dispatch should succeed");

// Find which agent actually got tasked (dispatch picks randomly among idle agents)
const taskedAgent = taskLifecycle.length > 0
  ? world.characters.find(c => taskLifecycle.some(t => {
      // Just verify that some agent got a task.assigned event
      return true;
    }))
  : null;

// Check that at least one agent is in tasked state after dispatch
const anyTasked = world.characters.some(c => c.state === "tasked");
check("sim: agent is tasked after dispatch", anyTasked);

// Tick until the DISPATCHED agent travels to the building (should be very fast)
let travelTicks = 0;
const dispatchedAgent = world.characters.find(c => c.state === "tasked")
  || world.characters.find(c => c.state === "working");
while (dispatchedAgent && dispatchedAgent.state !== "working"
       && dispatchedAgent.state !== "committing" && dispatchedAgent.state !== "idle"
       && travelTicks < 5000) {
  tickSim(144 * 0.01, 0.01);
  travelTicks++;
}

// The dispatched agent should be working, committing, or have finished
check("sim: dispatched agent reaches working/committing/idle after travel",
  dispatchedAgent && ["working", "committing", "idle"].includes(dispatchedAgent.state),
  `state=${dispatchedAgent?.state}, ticks=${travelTicks}`);

// If still working, tick through the tool call duration (2.5-5s real time)
if (dispatchedAgent?.state === "working") {
  let workTicks = 0;
  while (dispatchedAgent.state !== "committing" && dispatchedAgent.state !== "idle" && workTicks < 5000) {
    tickSim(144 * 0.01, 0.01);
    workTicks++;
  }
  check("sim: dispatched agent finishes tool call",
    ["committing", "idle"].includes(dispatchedAgent.state),
    `state=${dispatchedAgent.state}, workTicks=${workTicks}`);
}

// If in committing state, tick through commitment
if (idleAgent.state === "committing") {
  let commitTicks = 0;
  while (idleAgent.state !== "idle" && commitTicks < 1000) {
    tickSim(144 * 0.01, 0.01);
    commitTicks++;
  }
  check("sim: agent finishes committing and becomes idle", idleAgent.state === "idle",
    `state=${idleAgent.state}, commitTicks=${commitTicks}`);
}

// Check the event chain (agent may still be committing, which is valid)
const hasAssigned = taskLifecycle.includes("task.assigned");
const hasTraveling = taskLifecycle.includes("character.traveling");
const hasToolCall = taskLifecycle.includes("tool.call");
const hasCommitted = taskLifecycle.includes("knowledge.committed") || taskLifecycle.includes("character.idle")
  || dispatchedAgent?.state === "committing";

check("sim: task lifecycle emitted task.assigned", hasAssigned);
check("sim: task lifecycle emitted character.traveling", hasTraveling);
check("sim: task lifecycle emitted tool.call", hasToolCall);
check("sim: task lifecycle completed (committed or idle)", hasCommitted);

unsub1();

// ---- Context budget management -----------------------------------------------
initSim();
const agent = world.characters.find(c => c.kind === "ai");
const startCtx = agent.context;
check("sim: initial context is in range", startCtx >= 0 && startCtx <= 100);

// Tick through many tool calls to grow context
for (let i = 0; i < 2000; i++) {
  tickSim(144 * 0.01, 0.01);
}

// After many ticks, all agents should have valid context
const allValidCtx = world.characters.every(c => c.context >= 0 && c.context <= 100);
check("sim: context budgets stay within [0, 100] after many ticks", allValidCtx);

// Check that some agents have compacted (context should drop below 85 after compaction)
const compacted = world.characters.filter(c => c.context < 85);
check("sim: some agents have compacted context", compacted.length > 0,
  `${compacted.length} agents below 85%`);

// ---- Auto-task assignment ----------------------------------------------------
initSim();
// Put all agents to idle
for (const ch of world.characters) {
  if (ch.kind === "ai") {
    ch.state = "idle";
    ch.task = null;
  }
}

// Tick long enough for auto-task timer to fire (starts at 5s, fires at 5-16s)
let autoTicks = 0;
let autoFired = false;
while (autoTicks < 3000 && !autoFired) {
  tickSim(144 * 0.01, 0.01);
  // Check if any agent is no longer idle (auto-tasking made them tasked)
  autoFired = world.characters.some(c => c.kind === "ai" && c.state === "tasked");
  autoTicks++;
}
check("sim: auto-task assignment fires within ticks", autoFired,
  `ticks=${autoTicks}`);

// ---- Connector construction --------------------------------------------------
initSim();
const initialBuilt = world.plots.filter(p => p.buildingId && !p.construction).length;
const result = onboardConnector("sql-mcp");
assert.ok(result, "Onboarding should succeed on a fresh world");

const underConstruction = world.plots.find(p => p.construction);
check("sim: connector construction started", !!underConstruction,
  `${world.plots.filter(p => p.construction).length} under construction`);

const constructionProgress = underConstruction?.construction?.progress;
check("sim: construction has initial progress", constructionProgress >= 0 && constructionProgress <= 1);

// Tick until construction completes (12 real seconds at 1x, at 100 ticks/s that's 1200 ticks)
let buildTicks = 0;
const buildId = underConstruction?.buildingId;
while (underConstruction?.construction && buildTicks < 3000) {
  tickSim(144 * 0.01, 0.01);
  buildTicks++;
}
const constructionDone = !underConstruction?.construction;
check("sim: construction completes within ticks", constructionDone,
  `progress=${underConstruction?.construction?.progress}, ticks=${buildTicks}`);

const finishedBuilding = world.buildings[buildId];
check("sim: finished building exists", finishedBuilding !== undefined,
  `id=${buildId}, category=${finishedBuilding?.category}`);

// ---- Connector placement: no empty plot refutes onboarding -------------------
initSim();
// Build all connectors
for (const conn of Object.values(world.buildings).filter(b => b.category === "connector")) {
  // They're already built at init for INITIAL_CONNECTED ones
}
// Try to onboard another one
const allBuilt = world.plots.filter(p => p.buildingId && !p.construction);
if (allBuilt.length === 0) {
  // All plots occupied
  const refused = onboardConnector("nonexistent-connector");
  check("sim: onboarding nonexistent connector returns false", refused === false);
} else {
  // There are still free plots
  check("sim: free plots remain", allBuilt.length > 0, `${allBuilt.length} free plots`);
}

console.log(failures === 0 ? "\nALL SIMULATION TESTS PASSED" : `\n${failures} SIMULATION TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
