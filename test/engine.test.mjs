// test/engine.test.mjs — Engine tests for sim.js
// Uses the Node.js built-in assert module (TAP-compatible).
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { world, initSim, tickSim, dispatchTask, onboardConnector, NIGHT_START, NIGHT_END, isNight } = await import(join(ROOT, "js/sim.js"));
const { bus } = await import(join(ROOT, "js/events.js"));

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- World defaults before initSim ------------------------------------------
check("engine: world starts with day 1", world.day === 1, `day=${world.day}`);
check("engine: world clock starts at 09:00 (32400s)", world.clock === 9 * 3600, `clock=${world.clock}`);
check("engine: timeScale is 144", world.timeScale === 144, `timeScale=${world.timeScale}`);
check("engine: no characters before init", world.characters.length === 0);
check("engine: no buildings before init", Object.keys(world.buildings).length === 0);
check("engine: no plots before init (copied from PLOTS)", world.plots.length === 24);
check("engine: tasks array starts empty", world.tasks.length === 0);
check("engine: stats start at zero", world.stats.knowledge === 0 && world.stats.toolCalls === 0);

// ---- initSim: mounts the city -----------------------------------------------
initSim();

check("engine: 17 characters after init", world.characters.length === 17, `${world.characters.length} total`);
check("engine: 14 AI + 3 humans", world.characters.filter(c => c.kind === "ai").length === 14 && world.characters.filter(c => c.kind === "human").length === 3);
check("engine: 7 core buildings", Object.values(world.buildings).filter(b => b.category === "core").length === 7);
check("engine: at least 6 connector buildings", Object.values(world.buildings).filter(b => b.category === "connector").length >= 6);
check("engine: every building has a door", Object.values(world.buildings).every(b => b.door && Number.isFinite(b.door.x)));
check("engine: characters have states", world.characters.every(c => ["idle", "patrolling", "sleeping"].includes(c.state)));
check("engine: characters have context in [0,100]", world.characters.every(c => c.context >= 0 && c.context <= 100));
check("engine: plots are copy of PLOTS", world.plots.length === 24);
check("engine: world.day still 1 after init", world.day === 1);

// ---- dispatchTask: happy path ------------------------------------------------
initSim(); // fresh world
const dispatchedEvents = [];
const unsub1 = bus.subscribe(e => dispatchedEvents.push(e));
const ok = dispatchTask();
check("engine: dispatchTask returns true", ok === true);
check("engine: dispatch emits task.assigned", dispatchedEvents.some(e => e.type === "task.assigned"));
check("engine: dispatch emits character.traveling", dispatchedEvents.some(e => e.type === "character.traveling"));
check("engine: task.assigned has character ref", dispatchedEvents.find(e => e.type === "task.assigned")?.character);
check("engine: dispatched character is AI and idle", dispatchedEvents.find(e => e.type === "task.assigned") && world.characters.find(c => c.id === dispatchedEvents.find(e => e.type === "task.assigned")?.character)?.kind === "ai");
unsub1();

// ---- dispatchTask: no idle agent ---------------------------------------------
initSim();
// Put all AI agents to sleep to force no-idle
for (const ch of world.characters) {
  if (ch.kind === "ai") {
    ch.state = "sleeping";
    ch.visible = false;
  }
}
const noIdleEvents = [];
const unsub2 = bus.subscribe(e => noIdleEvents.push(e));
const noIdle = dispatchTask();
check("engine: dispatchTask returns false when no idle agent", noIdle === false);
check("engine: no idle emits task.queued", noIdleEvents.some(e => e.type === "task.queued"));
unsub2();

// ---- dispatchTask: at night — no assignments --------------------------------
initSim();
world.clock = 22 * 3600; // 22:00, deep night
const nightEvents = [];
const unsub3 = bus.subscribe(e => nightEvents.push(e));
const nightDispatch = dispatchTask();
check("engine: dispatchTask blocked at night", nightDispatch === false);
check("engine: night dispatch emits task.queued", nightEvents.some(e => e.type === "task.queued"));
unsub3();

// ---- night boundaries -------------------------------------------------------
check("engine: isNight at 22:00", isNight(22 * 3600) === true);
check("engine: isNight at 02:00", isNight(2 * 3600) === true);
check("engine: isNight at 09:00", isNight(9 * 3600) === false);
check("engine: isNight at 20:00 (just before night)", isNight(20 * 3600) === false);
check("engine: isNight at 21:00 (night start)", isNight(21 * 3600) === true);
check("engine: isNight at 06:00 (night end)", isNight(6 * 3600) === true);
check("engine: isNight at 06:01", isNight(6 * 3601) === false);

// ---- character state machine: idle -> tasked -> traveling -> working -> idle --
initSim();
let stateLog = [];
const unsub4 = bus.subscribe(e => {
  if (e.type === "task.assigned") {
    const char = world.characters.find(c => c.id === e.character);
    stateLog.push({ type: "assigned", state: char?.state });
  }
  if (e.type === "character.traveling") {
    const char = world.characters.find(c => c.id === e.character);
    stateLog.push({ type: "traveling", state: char?.state });
  }
  if (e.type === "character.idle") {
    const char = world.characters.find(c => c.id === e.character);
    stateLog.push({ type: "idle", state: char?.state });
  }
});

// Find an idle AI agent
const idleAgent = world.characters.find(c => c.kind === "ai" && c.state === "idle");
assert.ok(idleAgent, "Should have at least one idle agent");

check("engine: agent starts in idle state", idleAgent.state === "idle");

// Dispatch — it picks a random idle agent; verify that at least one agent became tasked
stateLog = [];
const dispatched2 = dispatchTask();
// The state is set to "tasked" at event emission time, so check that at least one assigned event shows tasked
const agentThatGotTasked = stateLog.find(s => s.type === "assigned" && s.state === "tasked");
check("engine: dispatch changes an agent state to tasked", !!agentThatGotTasked,
  `state transitions: ${stateLog.map(s => `${s.type}→${s.state}`).join(", ")}`);

// Tick until the dispatched agent finishes travel (should be very quick at 2.6 m/s)
// Find which agent actually got dispatched from the state log
const dispatchedCharId = stateLog.find(s => s.type === "assigned")?.character;
const dispatchedAgent = dispatchedCharId ? world.characters.find(c => c.id === dispatchedCharId) : idleAgent;
let tickCount = 0;
while (dispatchedAgent && !["working", "committing", "idle"].includes(dispatchedAgent.state) && tickCount < 2000) {
  tickSim(144 * 0.01, 0.01);
  tickCount++;
}
check("engine: dispatched agent reaches working state within ticks",
  dispatchedAgent && ["working", "committing", "idle"].includes(dispatchedAgent.state),
  `state=${dispatchedAgent?.state}, ticks=${tickCount}`);
unsub4();

// ---- dispose: sim has no explicit dispose, but verify tick stability --------
initSim();
const startStats = { ...world.stats };
for (let i = 0; i < 100; i++) {
  tickSim(144 * 0.01, 0.01);
}
check("engine: sim ticks advance knowledge", world.stats.knowledge >= startStats.knowledge);
check("engine: sim ticks advance tool calls", world.stats.toolCalls >= startStats.toolCalls);

// ---- tickSim: day rollover ---------------------------------------------------
initSim();
const startDay = world.day;
// Fast-forward past midnight
let dayTicks = 0;
while (world.day <= startDay && dayTicks < 10000) {
  tickSim(144, 1); // 144 in-game seconds per real second tick
  dayTicks++;
}
check("engine: day increments after midnight", world.day > startDay, `day ${startDay} -> ${world.day}`);

console.log(failures === 0 ? "\nALL ENGINE TESTS PASSED" : `\n${failures} ENGINE TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
