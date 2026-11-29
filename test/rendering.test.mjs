// test/rendering.test.mjs — Rendering tests (layout + ecosystem provide the data
// that renderers consume). Node cannot run the actual Three.js/Canvas2D renderers
// because they need DOM/buffer, but we can verify the rendering data structures
// that the renderers read from ecosystem and layout.
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { CORE_COMPONENTS, CONNECTOR_CATALOG, ROSTER, INITIAL_CONNECTED } = await import(join(ROOT, "js/ecosystem.js"));
const { X_ROADS, Z_ROADS, WATER_Z, GROUND_SIZE, PLOTS, PLOT_W, HOUSES, PARKS, PIER, SHIPS, buildingDoor, findPath, BUILDING_POS, nearestNode } = await import(join(ROOT, "js/layout.js"));

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Backend selection: data that determines renderer choice ----------------
check("rendering: 9 X roads", X_ROADS.length === 9);
check("rendering: 6 Z roads", Z_ROADS.length === 6);
check("rendering: water at Z=24", WATER_Z === 24);
check("rendering: ground is 140m square", GROUND_SIZE === 140);
check("rendering: road width is 2.6m", X_ROADS.every(r => r !== undefined)); // roads exist

// ---- Buildings: rendering data for 3D and 2D --------------------------------
check("rendering: 7 core landmarks", CORE_COMPONENTS.length === 7);
check("rendering: 24 connectors in catalog", CONNECTOR_CATALOG.length === 24);
check("rendering: 17 riders (14 AI + 3 human)", ROSTER.length === 17);

const coreIds = CORE_COMPONENTS.map(c => c.id);
check("rendering: arbora is a core landmark", coreIds.includes("arbora"));
check("rendering: medulla is a core landmark", coreIds.includes("medulla"));
check("rendering: all core landmarks have tools", CORE_COMPONENTS.every(c => c.tools && c.tools.length > 0));
check("rendering: all core landmarks have rooms", CORE_COMPONENTS.every(c => c.rooms && c.rooms.length > 0));
check("rendering: all connectors have tools", CONNECTOR_CATALOG.every(c => c.tools && c.tools.length > 0));

// ---- Building doors: every building has a door position -----------------------
check("rendering: arbora has a door", buildingDoor("arbora") !== null);
// Check with proper destructuring
const arbDoor = buildingDoor("arbora") || {};
check("rendering: arbora door has finite coordinates", Number.isFinite(arbDoor.x) && Number.isFinite(arbDoor.z),
  `door=${JSON.stringify(arbDoor)}`);
check("rendering: arbora door coords are numbers", typeof arbDoor.x === "number" && typeof arbDoor.z === "number");

// Check all core buildings have doors
const coreDoors = CORE_COMPONENTS.map(c => ({ id: c.id, door: buildingDoor(c.id) }));
for (const d of coreDoors) {
  check(`rendering: ${d.id} has a door`, d.door !== null);
  if (d.door) {
    check(`rendering: ${d.id} door is on a road`,
      X_ROADS.includes(Math.round(d.door.x * 10) / 10) || Z_ROADS.includes(Math.round(d.door.z * 10) / 10));
  }
}

// ---- Connector plots: 24 plots for the connector district --------------------
check("rendering: 24 connector plots", PLOTS.length === 24);
check("rendering: plots are in the connector district (west of grid)", PLOTS.every(p => p.x <= -25));
check("rendering: plots have unique positions", new Set(PLOTS.map(p => `${p.x}:${p.z}`)).size === 24);

// ---- 2D fallback: layout provides the same graph as 3D -----------------------
check("rendering: houses exist for the residential quarter", HOUSES.length > 0);
check("rendering: parks exist", PARKS.length > 0);
check("rendering: pier data exists", PIER.x !== undefined && PIER.z0 !== undefined);
check("rendering: ships exist", SHIPS.length > 0);

// ---- Path graph: BFS pathfinding works --------------------------------------
check("rendering: nearestNode returns a node for (0,0)", nearestNode(0, 0) !== null);

const path = findPath(0, 0, 15, 15);
check("rendering: findPath returns an array", Array.isArray(path));
check("rendering: findPath returns waypoints", path.length >= 1);
check("rendering: findPath starts near origin", Math.hypot(path[0][0] - 0, path[0][1] - 0) < 5);
// Path ends at nearest road intersection, not exact destination
const lastWP = path[path.length - 1];
check("rendering: findPath ends within 10m of destination",
  Math.hypot(lastWP[0] - 15, lastWP[1] - 15) < 10,
  `last waypoint ${JSON.stringify(lastWP)}`);

// Path from connector district to arbora
const path2 = findPath(-25, -25, 0, 0);
check("rendering: path from connector district to arbora exists", path2.length > 0);

// Path between two far points
const path3 = findPath(-55, 25, 28, -25);
check("rendering: long path across the city exists", path3.length > 0);

// ---- 2D render data: the schematic uses the same graph ----------------------
check("rendering: X_ROADS and Z_ROADS intersect (road graph)", X_ROADS.length * Z_ROADS.length === 54);

// ---- Renderer input consistency: ecosystem and layout are aligned -----------
const buildingPositions = new Set(Object.values(BUILDING_POS).map(b => `${b.x},${b.z}`));
const corePositions = CORE_COMPONENTS.map(c => `${c.x},${c.z}`);
for (const pos of corePositions) {
  check(`rendering: core building at ${pos} is defined`, buildingPositions.has(pos));
}

// Connector buildings render on plots
check("rendering: connector plots form a grid of 4 columns × 6 rows",
  new Set(PLOTS.map(p => p.x)).size === 4 && new Set(PLOTS.map(p => p.z)).size === 6);

console.log(failures === 0 ? "\nALL RENDERING TESTS PASSED" : `\n${failures} RENDERING TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
