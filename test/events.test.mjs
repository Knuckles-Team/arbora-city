// test/events.test.mjs — Event bus tests
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const {
  bus, EVENT_TYPES, makeEvent, injectLive, setMode, getMode, setTimeSource,
  externalDropped,
} = await import(join(ROOT, "js/events.js"));

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Event emission and subscription -----------------------------------------
let receivedEvents = [];
const unsub = bus.subscribe(e => {
  receivedEvents.push(e);
});

bus.emit(makeEvent("character.spawned", { character: "test-agent" }, "Agent joins"));
bus.emit(makeEvent("task.assigned", { character: "test-agent", task: "t-1" }, "Task assigned"));

check("events: subscriber receives emitted events", receivedEvents.length === 2);
check("events: first event is character.spawned", receivedEvents[0].type === "character.spawned");
check("events: second event is task.assigned", receivedEvents[1].type === "task.assigned");
check("events: event has refs", receivedEvents[0].character === "test-agent");
check("events: event has detail", receivedEvents[0].detail === "Agent joins");
check("events: event has an id", receivedEvents[0].id && receivedEvents[0].id.startsWith("ev-"));

// ---- Unsubscribe -------------------------------------------------------------
unsub();
bus.emit(makeEvent("character.idle", { character: "test-agent" }, "Agent idles"));
check("events: unsubscribed listener stops receiving", receivedEvents.length === 2);

// ---- Known event types -------------------------------------------------------
const expectedTypes = [
  "character.spawned", "character.idle", "character.traveling",
  "character.sleeping", "character.waking",
  "task.assigned", "task.queued", "task.pending_approval", "task.approved",
  "tool.call", "tool.result", "task.failed", "task.done",
  "knowledge.committed", "context.compacted",
  "connector.joined", "construction.progress", "building.completed",
  "operator.dispatched", "asset.verified", "asset.failed", "mode.selected",
];
check("events: all expected types are known",
  expectedTypes.every(t => EVENT_TYPES.includes(t)));
check("events: EVENT_TYPES matches expected types",
  EVENT_TYPES.length === expectedTypes.length);

// ---- Event types not known produce a warning ---------------------------------
// We capture console.warn by temporarily replacing it
let warnedUnknown = false;
const origWarn = console.warn;
console.warn = (...args) => {
  if (String(args[0]).includes("unknown type")) warnedUnknown = true;
};
bus.emit(makeEvent("bogus.event.type", {}, "This type is not in the list"));
check("events: unknown event type triggers a warning", warnedUnknown);
console.warn = origWarn;

// ---- Mode switching (simulated ↔ live) ---------------------------------------
check("events: default mode is simulated", getMode() === "simulated");

// Re-subscribe for mode tests
const modeEvents = [];
const unsubMode = bus.subscribe(e => modeEvents.push(e));

setMode("live");
check("events: mode switches to live", getMode() === "live");
check("events: mode change emits mode.selected",
  modeEvents.some(e => e.type === "mode.selected" && e.mode === "live"));

setMode("simulated");
check("events: mode switches back to simulated", getMode() === "simulated");

// ---- Event timing with clock source ------------------------------------------
let clockValue = 36000; // 10:00 in-game
setTimeSource(() => clockValue);

const timedEvents = [];
const unsub2 = bus.subscribe(e => timedEvents.push(e));

bus.emit(makeEvent("character.waking", { character: "test-agent" }));
check("events: event gets clock timestamp", timedEvents[0].ts === 36000);

// Advance the clock
clockValue = 36100;
bus.emit(makeEvent("character.sleeping", { character: "test-agent" }));
check("events: event gets updated clock timestamp", timedEvents[1].ts === 36100);

unsub2();

// ---- Live bridge: injectLive -------------------------------------------------
check("events: injectLive accepts known type",
  injectLive({ type: "tool.call", character: "ext", detail: "probe" }) === true);

check("events: injectLive rejects null", injectLive(null) === false);
check("events: injectLive rejects missing type", injectLive({}) === false);
check("events: injectLive rejects unknown type", injectLive({ type: "unknown.type" }) === false);

check("events: external dropped count is correct", externalDropped() >= 1,
  `dropped=${externalDropped()}`);

// ---- Event ring: recent is bounded -------------------------------------------
const initialRecent = bus.recent().length;
for (let i = 0; i < 250; i++) {
  bus.emit(makeEvent("tool.call", { character: `agent-${i}` }, `Event ${i}`));
}
const recentAfter = bus.recent();
check("events: recent ring is bounded at 200", recentAfter.length <= 200,
  `${recentAfter.length} events in ring`);
check("events: recent ring has recent events",
  recentAfter[recentAfter.length - 1]?.detail === "Event 249");

// ---- Events have unique ids --------------------------------------------------
const allIds = new Set(recentAfter.map(e => e.id));
check("events: all events have unique ids", allIds.size === recentAfter.length);

// ---- makeEvent creates the right shape ----------------------------------------
const evt = makeEvent("task.assigned", { character: "a1", task: "t-1", building: "b1" }, "Detail text");
check("events: makeEvent includes refs", evt.character === "a1" && evt.task === "t-1" && evt.building === "b1");
check("events: makeEvent includes detail", evt.detail === "Detail text");
check("events: makeEvent does NOT include id (assigned by emit)", !evt.id);
check("events: makeEvent does NOT include ts (assigned by emit)", evt.ts === undefined);

console.log(failures === 0 ? "\nALL EVENTS TESTS PASSED" : `\n${failures} EVENTS TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
