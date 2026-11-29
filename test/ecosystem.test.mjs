// test/ecosystem.test.mjs — Ecosystem data tests
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { CORE_COMPONENTS, CONNECTOR_CATALOG, ROSTER, INITIAL_CONNECTED } = await import(join(ROOT, "js/ecosystem.js"));
const { PLOTS, buildingDoor, BUILDING_POS } = await import(join(ROOT, "js/layout.js"));
const { world, initSim } = await import(join(ROOT, "js/sim.js"));

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Landmark creation -------------------------------------------------------
check("eco: 7 core landmarks", CORE_COMPONENTS.length === 7);

const coreIds = CORE_COMPONENTS.map(c => c.id);
const expectedIds = ["arbora", "medulla", "meristem", "overstory", "tuig", "axil", "scion"];
for (const id of expectedIds) {
  check(`eco: ${id} is in core components`, coreIds.includes(id));
}

check("eco: each landmark has id, name, color, tools, rooms, position",
  CORE_COMPONENTS.every(c =>
    c.id && c.name && c.color && c.tools && Array.isArray(c.tools) &&
    c.rooms && Array.isArray(c.rooms) && c.x != null && c.z != null
  ));

check("eco: each landmark has a unique id",
  new Set(CORE_COMPONENTS.map(c => c.id)).size === CORE_COMPONENTS.length);

check("eco: all core landmarks have at least 1 tool",
  CORE_COMPONENTS.every(c => c.tools.length >= 1));

check("eco: all core landmarks have at least 1 room",
  CORE_COMPONENTS.every(c => c.rooms.length >= 1));

// ---- Connector placement -----------------------------------------------------
check("eco: 24 connectors in catalog", CONNECTOR_CATALOG.length === 24);
check("eco: all connectors have id, name, tools",
  CONNECTOR_CATALOG.every(c => c.id && c.name && c.tools && c.tools.length > 0));

const connectorIds = CONNECTOR_CATALOG.map(c => c.id);
check("eco: connectors have unique ids",
  new Set(connectorIds).size === CONNECTOR_CATALOG.length);

check("eco: connector count matches plot count",
  CONNECTOR_CATALOG.length === PLOTS.length,
  `catalog=${CONNECTOR_CATALOG.length}, plots=${PLOTS.length}`);

// Initial connected should be a subset of catalog
check("eco: INITIAL_CONNECTED is subset of catalog",
  INITIAL_CONNECTED.every(id => connectorIds.includes(id)));
check("eco: INITIAL_CONNECTED has at least 6 connectors",
  INITIAL_CONNECTED.length >= 6,
  `${INITIAL_CONNECTED.length} connected at boot`);

// ---- Mapping catalog resolution ----------------------------------------------
// After initSim, connector buildings should be in world.buildings
initSim();
const connectorBuildings = Object.values(world.buildings).filter(b => b.category === "connector");
check("eco: connector buildings created from INITIAL_CONNECTED",
  connectorBuildings.length === INITIAL_CONNECTED.length);

// Each connector should have tools and rooms
check("eco: connector buildings have tools",
  connectorBuildings.every(b => b.tools && b.tools.length > 0));
check("eco: connector buildings have rooms",
  connectorBuildings.every(b => b.rooms && b.rooms.length > 0));

// ---- District placement: connector district is west of main grid -------------
check("eco: connector district is west of main grid",
  PLOTS.every(p => p.x < Math.min(...Object.values(BUILDING_POS).map(b => b.x))));

check("eco: connector plots form a grid",
  new Set(PLOTS.map(p => p.x)).size === 4 && new Set(PLOTS.map(p => p.z)).size === 6);

// ---- Roster verification -----------------------------------------------------
check("eco: 17 riders total", ROSTER.length === 17);
check("eco: 3 humans in roster", ROSTER.filter(r => r.kind === "human").length === 3);
check("eco: 14 AI in roster", ROSTER.filter(r => r.kind === "ai").length === 14);

// Every rider has required fields
check("eco: every rider has required fields",
  ROSTER.every(r => r.kind && r.rider && r.name && r.hue != null));

// Human riders
const humans = ROSTER.filter(r => r.kind === "human");
const humanRiders = humans.map(r => r.rider);
check("eco: the-mayor is human", humanRiders.includes("the-mayor"));
check("eco: officer-meter is human", humanRiders.includes("officer-meter"));
check("eco: pivot is human", humanRiders.includes("pivot"));

// ---- Connector archetypes ----------------------------------------------------
const archetypes = new Set(CONNECTOR_CATALOG.map(c => c.archetype || c.kind));
check("eco: connectors have diverse archetypes", archetypes.size >= 5,
  `archetypes: ${[...archetypes].join(", ")}`);

// ---- Live connectors ---------------------------------------------------------
const liveConnectors = CONNECTOR_CATALOG.filter(c => c.live);
check("eco: some connectors are marked live", liveConnectors.length > 0,
  `${liveConnectors.length} live connectors`);

// ---- Data integrity: no duplicate ids across types ---------------------------
const allIds = new Set([...coreIds, ...connectorIds, ...ROSTER.map(r => r.rider)]);
check("eco: no ID collisions between cores, connectors, and riders",
  allIds.size === coreIds.length + connectorIds.length + ROSTER.length);

// ---- Connector tool diversity ------------------------------------------------
const allTools = CONNECTOR_CATALOG.flatMap(c => c.tools);
check("eco: connectors collectively have diverse tools",
  new Set(allTools).size > 30,
  `${new Set(allTools).size} unique tools across ${allTools.length} tool references`);

console.log(failures === 0 ? "\nALL ECOSYSTEM TESTS PASSED" : `\n${failures} ECOSYSTEM TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
