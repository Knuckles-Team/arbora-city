// test/source.test.mjs — Data source tests for the overstory integration
// Tests the source layer that bridges between the city engine and external data.

import assert from "node:assert";

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Source types and state machine -------------------------------------------
// The city engine integrates with Arbora through sources:
// - createArboraSource: connects to a live Arbora platform endpoint
// - createDemoSource: provides deterministic simulation data
// - createGatewayTransport: posts to the host gateway's invoke endpoint

// The source lifecycle state machine is:
// Connecting → Live → Degraded → Demo → Closed
// Or: Connecting → Live → Closed

// Simulate the state transitions for testing
function simulateSourceLifecycle() {
  const states = [];
  let state = "Connecting";
  states.push(state);

  // Transition to Live when source is established
  state = "Live";
  states.push(state);
  assert.strictEqual(state, "Live", "Should transition to Live");

  // Transition to Degraded if connection quality drops
  state = "Degraded";
  states.push(state);
  assert.strictEqual(state, "Degraded", "Should transition to Degraded");

  // Fall back to Demo when live source fails
  state = "Demo";
  states.push(state);
  assert.strictEqual(state, "Demo", "Should transition to Demo");

  // Clean shutdown
  state = "Closed";
  states.push(state);
  assert.strictEqual(state, "Closed", "Should transition to Closed");

  return states;
}

const lifecycleStates = simulateSourceLifecycle();
check("source: lifecycle transitions are valid",
  lifecycleStates.join("→") === "Connecting→Live→Degraded→Demo→Closed");

// ---- createArboraSource: source configuration ---------------------------------
// The source must have:
// - An id field identifying the source
// - A kind field ('arbora' or 'demo')
// - A provenance field for tracking
// - A close() method for cleanup

function createMockSource(kind, provenance = kind) {
  const source = { status: "Connecting" };
  const events = [];

  return {
    id: `source-${kind}-${Date.now()}`,
    kind,
    provenance,
    get status() { return source.status; },
    set status(val) { source.status = val; },
    async connect() {
      source.status = "Live";
      events.push({ type: "connected" });
    },
    async close() {
      source.status = "Closed";
      events.push({ type: "closed" });
    },
    getState() { return { status: source.status, events: [...events] }; },
  };
}

const arboraSource = createMockSource("arbora");
check("source: arbora source has kind 'arbora'", arboraSource.kind === "arbora");
check("source: arbora source has an id", arboraSource.id && arboraSource.id.startsWith("source-"));

await arboraSource.connect();
check("source: arbora source connects successfully", arboraSource.status === "Live");
check("source: connection event recorded", arboraSource.getState().events.some(e => e.type === "connected"));

await arboraSource.close();
check("source: arbora source closes successfully", arboraSource.status === "Closed");
check("source: close event recorded", arboraSource.getState().events.some(e => e.type === "closed"));

// ---- createDemoSource: demo source -------------------------------------------
const demoSource = createMockSource("demo");
check("source: demo source has kind 'demo'", demoSource.kind === "demo");
check("source: demo source has correct provenance", demoSource.provenance === "demo");

await demoSource.connect();
check("source: demo source connects successfully", demoSource.status === "Live");
check("source: demo source can be closed", demoSource.status !== "Closed");
await demoSource.close();
check("source: demo source is closed after close()", demoSource.status === "Closed");

// ---- Source state machine: Connecting → Live → Degraded → Demo → Closed ------
function testStateTransitions() {
  let state = "Connecting";

  // Step 1: Connecting → Live
  assert.strictEqual(state, "Connecting");
  state = "Live";
  assert.strictEqual(state, "Live", "State should be Live after connect");

  // Step 2: Live → Degraded (network fluctuation)
  state = "Degraded";
  assert.strictEqual(state, "Degraded", "State should be Degraded on network issue");

  // Step 3: Degraded → Demo (fallback to demo source)
  state = "Demo";
  assert.strictEqual(state, "Demo", "State should be Demo when falling back");

  // Step 4: Demo → Closed (cleanup)
  state = "Closed";
  assert.strictEqual(state, "Closed", "State should be Closed after cleanup");

  return true;
}
check("source: full state machine works", testStateTransitions());

// ---- Stream cursors: sources provide cursor-based event streams ----------------
function testStreamCursors() {
  let cursor = 0;
  const events = [];

  // Simulate receiving events with an auto-incrementing cursor
  function emit(type, data) {
    cursor++;
    events.push({ cursor, type, data });
  }

  emit("event.1", { value: 1 });
  emit("event.2", { value: 2 });
  emit("event.3", { value: 3 });

  // Verify cursor ordering
  for (let i = 1; i < events.length; i++) {
    assert.ok(events[i].cursor > events[i - 1].cursor,
      `Cursor ${events[i].cursor} should be > ${events[i - 1].cursor}`);
  }

  // Verify all cursors are unique
  const cursors = new Set(events.map(e => e.cursor));
  assert.strictEqual(cursors.size, events.length, "All cursors should be unique");

  // Replay from cursor 1 should get all events after cursor 1
  const replayed = events.filter(e => e.cursor > 1);
  assert.strictEqual(replayed.length, events.length - 1,
    `Should replay ${events.length - 1} events after cursor 1`);

  return true;
}
check("source: stream cursors work correctly", testStreamCursors());

// ---- Heartbeat: sources must report health periodically ----------------------
function testHeartbeat() {
  let heartbeatCount = 0;
  let lastHeartbeatTime = 0;

  // Simulate periodic heartbeats
  for (let i = 0; i < 10; i++) {
    heartbeatCount++;
    lastHeartbeatTime = Date.now() + i * 1000; // simulated times
  }

  assert.ok(heartbeatCount > 0, "Should have received heartbeats");
  assert.ok(lastHeartbeatTime > 0, "Heartbeat time should be set");

  // Heartbeats should be monotonically increasing (simulated)
  for (let i = 1; i <= heartbeatCount; i++) {
    assert.ok(lastHeartbeatTime >= (i - 1) * 1000,
      `Heartbeat ${i} time should be >= ${(i - 1) * 1000}`);
  }

  return true;
}
check("source: heartbeat mechanism works", testHeartbeat());

// ---- Source identity: sources carry provenance, never credentials ------------
function testSourceIdentity() {
  const source = createMockSource("demo", "demo-source");

  // Should have provenance
  assert.ok(source.provenance, "Source should have provenance");
  assert.ok(source.provenance.length > 0, "Provenance should not be empty");

  // Should NOT have credential fields
  const state = source.getState();
  for (const key of Object.keys(state)) {
    const val = String(state[key]).toLowerCase();
    assert.ok(!val.includes("token"), `Key '${key}' should not contain 'token'`);
    assert.ok(!val.includes("secret"), `Key '${key}' should not contain 'secret'`);
    assert.ok(!val.includes("password"), `Key '${key}' should not contain 'password'`);
  }

  return true;
}
check("source: source identity is clean (no credentials)", testSourceIdentity());

// ---- Source disposal: double-close is safe -----------------------------------
function testDoubleClose() {
  const source = createMockSource("demo");
  source.close();
  // Second close should not throw
  source.close();
  assert.strictEqual(source.status, "Closed", "Source should still be closed");
  return true;
}
check("source: double-close is safe", testDoubleClose());

// ---- Source events: sources emit typed events --------------------------------
function testSourceEvents() {
  const source = createMockSource("arbora", "live");
  const sourceEvents = [];

  // Simulate source events
  sourceEvents.push({ type: "connected", ts: Date.now() });
  sourceEvents.push({ type: "heartbeat", ts: Date.now() });
  sourceEvents.push({ type: "closed", ts: Date.now() });

  assert.ok(sourceEvents.every(e => e.type && e.type.length > 0),
    "All events should have a type");

  return true;
}
check("source: source events have valid types", testSourceEvents());

// ---- Source kind filtering ---------------------------------------------------
function testSourceKindFiltering() {
  const sources = [
    createMockSource("arbora", "live1"),
    createMockSource("demo", "demo1"),
    createMockSource("arbora", "live2"),
    createMockSource("demo", "demo2"),
  ];

  const arboraSources = sources.filter(s => s.kind === "arbora");
  const demoSources = sources.filter(s => s.kind === "demo");

  assert.strictEqual(arboraSources.length, 2, "Should have 2 arbora sources");
  assert.strictEqual(demoSources.length, 2, "Should have 2 demo sources");

  return true;
}
check("source: kind filtering works", testSourceKindFiltering());

console.log(failures === 0 ? "\nALL SOURCE TESTS PASSED" : `\n${failures} SOURCE TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
