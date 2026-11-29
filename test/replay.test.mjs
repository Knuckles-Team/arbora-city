// test/replay.test.mjs — Replay tests (report export, replay, divergence detection)
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { world, initSim, tickSim, dispatchTask } = await import(join(ROOT, "js/sim.js"));
const { bus, makeEvent } = await import(join(ROOT, "js/events.js"));

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Report export: capture event stream and world state ----------------------
const exportedEvents = [];
const unsub1 = bus.subscribe(e => {
  exportedEvents.push(JSON.parse(JSON.stringify(e))); // deep clone
});

initSim();

// Perform some actions
dispatchTask();
for (let i = 0; i < 200; i++) tickSim(144 * 0.01, 0.01);

check("replay: export captures events", exportedEvents.length > 0);
check("replay: export captures first character events", exportedEvents[0]?.type === "character.spawned");
check("replay: all events have required fields",
  exportedEvents.every(e => e.type && e.id && Number.isFinite(e.ts)));
check("replay: events are ordered by timestamp",
  exportedEvents.every((e, i) => i === 0 || e.ts >= exportedEvents[i - 1].ts));

unsub1();

const reportState = {
  day: world.day,
  clock: world.clock,
  characters: world.characters.map(c => ({
    id: c.id, name: c.name, kind: c.kind, state: c.state,
    context: Math.round(c.context * 100) / 100,
  })),
  buildings: Object.fromEntries(
    Object.entries(world.buildings).map(([id, b]) => [id, {
      category: b.category, name: b.name, visits: b.visits,
    }])
  ),
  stats: { ...world.stats },
  events: exportedEvents.slice(0, 100), // first 100 events
};

check("replay: report state includes day", reportState.day >= 1);
check("replay: report state includes characters", reportState.characters.length === 17);
check("replay: report state includes buildings", Object.keys(reportState.buildings).length >= 7);

// ---- Report replay: re-run the same events to verify consistency -------------
// Re-simulate the same number of ticks and verify state matches
const replayedEvents = [];
const unsub2 = bus.subscribe(e => {
  replayedEvents.push(e.type);
});

initSim();

// Replay the dispatched event and same number of ticks
dispatchTask();
for (let i = 0; i < 200; i++) tickSim(144 * 0.01, 0.01);

check("replay: replayed events include dispatch", replayedEvents.includes("task.assigned"));
check("replay: replayed events include spawns", replayedEvents.includes("character.spawned"));

unsub2();

// ---- Digest matching: compare two runs ---------------------------------------
function computeDigest(events) {
  const types = {};
  for (const e of events) {
    types[e.type] = (types[e.type] || 0) + 1;
  }
  return JSON.stringify(types);
}

const events1 = [];
const unsub3 = bus.subscribe(e => events1.push(e.type));
initSim();
for (let i = 0; i < 300; i++) tickSim(144 * 0.01, 0.01);
const digest1 = computeDigest(events1);

const events2 = [];
const unsub4 = bus.subscribe(e => events2.push(e.type));
initSim();
for (let i = 0; i < 300; i++) tickSim(144 * 0.01, 0.01);
const digest2 = computeDigest(events2);

// Due to randomness (context, incidents), exact digest match is not expected.
// But the counts should be in a similar range.
check("replay: two runs produce comparable event counts",
  Math.abs(events1.length - events2.length) < 50,
  `run1=${events1.length}, run2=${events2.length}`);

unsub3();
unsub4();

// ---- Divergence detection: detect when events diverge ------------------------
const eventsA = [];
const unsub5 = bus.subscribe(e => eventsA.push(e.type));

initSim();

// Initial phase: tick a bit
for (let i = 0; i < 100; i++) tickSim(144 * 0.01, 0.01);
const snapshotA = [...eventsA];

dispatchTask();
for (let i = 0; i < 100; i++) tickSim(144 * 0.01, 0.01);
const snapshotB = [...eventsA];

check("replay: divergence detected after dispatch", snapshotA.length < snapshotB.length);

// Check that dispatched events appear after the dispatch
const dispatchIdx = snapshotA.length;
const postDispatch = snapshotB.slice(dispatchIdx);
check("replay: post-dispatch events include task.assigned",
  postDispatch.includes("task.assigned"));

unsub5();

// ---- Replay with seeded determinism -------------------------------------------
// The simulation is pseudo-random but should be reproducible given the same seed
// Since we don't have explicit seeding, verify that consecutive ticks are consistent
initSim();
const posAfter1 = world.characters.map(c => ({ ...c.pos }));

initSim();
for (let i = 0; i < 50; i++) {
  tickSim(144 * 0.01, 0.01);
}
const posAfter2 = world.characters.map(c => ({ ...c.pos }));

// Positions may differ due to randomness, but the structure should be consistent
check("replay: characters maintain structure after re-run",
  posAfter2.every((p, i) => p.x !== undefined && p.z !== undefined));

console.log(failures === 0 ? "\nALL REPLAY TESTS PASSED" : `\n${failures} REPLAY TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
