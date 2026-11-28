// test/verify.mjs — integration check for the arbora-city simulation.
//
// Exercises the real shipped modules (js/sim.js, js/events.js, js/layout.js)
// in Node and asserts the success criteria that do not require a renderer.
// Renderer-only evidence (nameplates, screenshots, console cleanliness in a
// real browser) is recorded in specs/arbora-city/checklists/requirements.md.
//
//   SC-001  first-load population and building counts
//   SC-002  dispatched task → complete event chain within 60 real seconds @1x
//   SC-003  onboarding a connector → construction ≤ 30 real s @1x, first
//           agent visit within 2 real minutes
//   SC-004  lockfile verification for all pinned assets
//   SC-005  a full in-game day at 4x speed with zero exceptions + invariants
//
// Usage: node test/verify.mjs

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const { world, initSim, tickSim, dispatchTask, onboardConnector } = await import(join(ROOT, "js/sim.js"));
const { bus, EVENT_TYPES, injectLive, externalDropped, setTimeSource } = await import(join(ROOT, "js/events.js"));
const { inWater } = await import(join(ROOT, "js/layout.js"));

// The bootstrap (js/main.js) binds the event clock to the in-game clock;
// mirror it here so stamped events carry in-game timestamps.
setTimeSource(() => world.clock);

// ---- harness ----------------------------------------------------------------
let failures = 0;
let unknownTypes = 0;
const origWarn = console.warn.bind(console);
console.warn = (...args) => {
  if (String(args[0]).includes("[events] unknown type")) unknownTypes++;
  origWarn(...args);
};

function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

const STEP = 1 / 30; // real seconds per tick
let simTime = 0;    // real seconds simulated so far
function tickReal(seconds) {
  const n = Math.round(seconds / STEP);
  for (let i = 0; i < n; i++) {
    tickSim(STEP * world.timeScale, STEP);
    simTime += STEP;
  }
}
function tickRealAt(seconds, speed) {
  const n = Math.round((seconds * speed) / STEP);
  for (let i = 0; i < n; i++) {
    tickSim(STEP * world.timeScale * speed, STEP * speed);
    simTime += STEP * speed;
  }
}

try {
  // ---- SC-004: lockfile (independent, so it runs even if the sim throws) ----
  {
    const lock = JSON.parse(readFileSync(join(ROOT, "assets.lock.json"), "utf8"));
    const files = Object.entries(lock.files);
    let ok = 0;
    const bad = [];
    for (const [path, spec] of files) {
      const buf = readFileSync(join(ROOT, path));
      if (buf.byteLength !== spec.bytes) { bad.push(`${path}: size ${buf.byteLength} != ${spec.bytes}`); continue; }
      const hash = createHash("sha256").update(buf).digest("hex");
      if (hash !== spec.sha256) bad.push(`${path}: sha256 mismatch`);
      else ok++;
    }
    check("SC-004: lockfile verifies every pinned file", bad.length === 0, `${ok}/${files.length} files verified${bad.length ? " — " + bad.join("; ") : ""}`);
  }

  // ---- SC-001: first-load counts --------------------------------------------
  initSim();
  {
    const ai = world.characters.filter(c => c.kind === "ai").length;
    const humans = world.characters.filter(c => c.kind === "human").length;
    check("SC-001a: 17 characters (14 AI + 3 human)", world.characters.length === 17 && ai === 14 && humans === 3,
      `${world.characters.length} total (${ai} AI, ${humans} human)`);
    const core = Object.values(world.buildings).filter(b => b.category === "core");
    check("SC-001b: 7 core landmarks", core.length === 7, core.map(b => b.name).join(", "));
    const conns = Object.values(world.buildings).filter(b => b.category === "connector");
    check("SC-001c: at least 6 connector buildings", conns.length >= 6, `${conns.length} built at boot`);
    check("SC-001d: every building has a door and walkable plot data",
      Object.values(world.buildings).every(b => b.door && Number.isFinite(b.door.x) && Number.isFinite(b.door.z)));
  }

  // ---- SC-002: dispatched task completes the full chain --------------------
  {
    // Subscribe BEFORE dispatching: task.assigned and the first
    // character.traveling fire synchronously inside dispatchTask().
    const seen = new Set();
    let agentId = null;
    const unsub = bus.subscribe((e) => {
      if (e.type === "task.assigned" && !agentId) agentId = e.character;
      if (!agentId) return;
      if (e.type === "task.assigned") seen.add("assigned");
      if (e.type === "character.traveling" && e.character === agentId) seen.add("traveling");
      if (e.type === "tool.call" && e.character === agentId) seen.add("call");
      if (e.type === "tool.result" && e.character === agentId) seen.add("result");
      if (e.type === "knowledge.committed" && e.character === agentId) seen.add("committed");
      if (e.type === "character.idle" && e.character === agentId) seen.add("idle");
    });
    const ok = dispatchTask();
    check("SC-002a: dispatch at boot succeeds", ok === true);
    const t0 = simTime;
    while (simTime - t0 < 60 &&
           !(seen.has("assigned") && seen.has("traveling") && seen.has("call") &&
            seen.has("result") && seen.has("committed") && seen.has("idle"))) {
      tickReal(STEP);
    }
    unsub();
    const need = ["assigned", "traveling", "call", "result", "committed", "idle"];
    const missing = need.filter(k => !seen.has(k));
    check("SC-002: full chain (assign→travel→tool call→commit→idle) ≤ 60 real s @1x",
      missing.length === 0, `chain complete after ${(simTime - t0).toFixed(1)} real s${missing.length ? " — missing: " + missing.join(", ") : ""}`);
  }

  // ---- SC-003: onboard a connector -------------------------------------------
  {
    const id = "searxng-mcp";
    const ok = onboardConnector(id);
    check("SC-003a: onboarding accepted", ok === true);
    const plot = world.plots.find(p => p.buildingId === id);
    check("SC-003b: construction started on an empty plot", !!plot && !!plot.construction);
    const u0 = simTime;
    while (plot.construction && simTime - u0 < 30) tickReal(STEP);
    check("SC-003c: construction completes within 30 real s @1x", !plot.construction,
      `finished in ${(simTime - u0).toFixed(1)} real s`);
    const v0 = simTime;
    let visited = false;
    const unsub = bus.subscribe((e) => {
      if (e.type === "tool.call" && e.building === id) visited = true;
    });
    while (!visited && simTime - v0 < 120) tickReal(STEP);
    unsub();
    check("SC-003d: first agent visit within 2 real minutes", visited,
      `first visit after ${(simTime - v0).toFixed(1)} real s`);
  }

  // ---- Live bridge vocabulary (supports ACITY-R015) --------------------------
  {
    check("bridge: known external type accepted", injectLive({ type: "tool.call", detail: "probe" }) === true);
    check("bridge: unknown external type dropped, not fatal", injectLive({ type: "bogus.type" }) === false && externalDropped() === 1);
  }

  // ---- SC-005: full in-game day at 4x, zero exceptions ------------------------
  {
    const dayStart = world.day;
    const clockStart = world.clock;
    const stats0 = { ...world.stats };
    const t5 = simTime;
    const slept = new Set(), woke = new Set();
    const unsub = bus.subscribe((e) => {
      if (e.type === "character.sleeping") slept.add(e.character);
      if (e.type === "character.waking") woke.add(e.character);
    });
    let guard = 0;
    // A full 24 in-game hours from the current clock position.
    while ((world.day === dayStart || world.clock < clockStart) && guard++ < 30000) tickRealAt(STEP, 4);
    unsub();
    check("SC-005a: full day elapsed at 4x", world.day > dayStart && world.clock >= clockStart,
      `day ${dayStart}→${world.day} in ${(simTime - t5).toFixed(1)} real s at 4x`);
    check("SC-005b: city stayed alive all day (tool calls + knowledge advanced)",
      world.stats.toolCalls > stats0.toolCalls && world.stats.knowledge > stats0.knowledge,
      `+${world.stats.toolCalls - stats0.toolCalls} tool calls, +${world.stats.knowledge - stats0.knowledge} knowledge`);
    check("SC-005c: night cycle ran — most characters slept and woke",
      slept.size >= 15 && woke.size >= 15, `${slept.size} slept, ${woke.size} woke`);
    const inWaterChars = world.characters.filter(c => inWater(c.pos.x, c.pos.z));
    check("SC-005d: no character left the walkable ground", inWaterChars.length === 0,
      inWaterChars.length ? inWaterChars.map(c => c.name).join(", ") : "all on land");
    const badCtx = world.characters.filter(c => !(c.context >= 0 && c.context <= 100));
    check("SC-005e: context budgets stayed in [0,100]", badCtx.length === 0,
      badCtx.length ? badCtx.map(c => `${c.name}:${c.context.toFixed(1)}`).join(", ") : "in range");
    check("SC-005f: no unknown event types emitted all day", unknownTypes === 0, `${unknownTypes} unknown-type warnings`);
  }

  // ---- Event hygiene ----------------------------------------------------------
  {
    const recent = bus.recent();
    check("hygiene: recent events are stamped with the in-game clock",
      recent.length > 0 && recent.every(e => Number.isFinite(e.ts) && e.ts > 0),
      `${recent.length} recent events, ts range ${Math.min(...recent.map(e => e.ts)).toFixed(0)}..${Math.max(...recent.map(e => e.ts)).toFixed(0)}`);
    check("hygiene: bus recent ring is bounded", recent.length <= 200);
  }
} catch (err) {
  failures++;
  console.log(`FAIL  uncaught exception during verification: ${err && err.stack ? err.stack.split("\n").slice(0, 4).join(" | ") : err}`);
}

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
