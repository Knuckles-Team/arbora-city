// test/layout.test.mjs — Layout tests (pathfinding, building placement, plot management)
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const {
  X_ROADS, Z_ROADS, WATER_Z, GROUND_SIZE, PLOTS, PLOT_W,
  HOUSES, PARKS, PIER, SHIPS,
  buildingDoor, findPath, nearestNode, BUILDING_POS, inWater,
} = await import(join(ROOT, "js/layout.js"));

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Pathfinding ----------------------------------------------------------------
check("layout: path from center to arbora is valid", findPath(0, 0, 0, 0).length >= 1);

const path1 = findPath(0, 0, 15, 15);
check("layout: path exists between two points", path1.length >= 1);
check("layout: path starts near origin", Math.hypot(path1[0][0] - 0, path1[0][1] - 0) < 5);

const path2 = findPath(-25, -25, 0, 0);
check("layout: path from connector district to center exists", path2.length >= 1);
check("layout: path ends near arbora", Math.hypot(path2[path2.length - 1][0], path2[path2.length - 1][1]) < 5);

const path3 = findPath(-55, 25, 28, -25);
check("layout: long path across the city exists", path3.length >= 1);
check("layout: path has multiple waypoints", path3.length >= 3);

// Pathfinding is deterministic (same input gives same output)
const pathA = findPath(0, 0, 15, -15);
const pathB = findPath(0, 0, 15, -15);
check("layout: pathfinding is deterministic",
  JSON.stringify(pathA) === JSON.stringify(pathB));

// Path from residential to connector district
const pathResToConn = findPath(24, -25, -55, 25);
check("layout: path from residential to connector district exists", pathResToConn.length >= 1);

// ---- Nearest node --------------------------------------------------------------
const node = nearestNode(0, 0);
check("layout: nearestNode returns a node for center", node !== null);
if (node) {
  check("layout: nearestNode has x,z", node.x != null && node.z != null);
  check("layout: nearestNode at center is the central intersection",
    node.x === 0 && node.z === 0,
    `got x=${node.x}, z=${node.z}`);
}

const node2 = nearestNode(10, 10);
check("layout: nearestNode for near-road point is on a road",
  X_ROADS.some(x => Math.abs(x - node2.x) < 0.01) &&
  Z_ROADS.some(z => Math.abs(z - node2.z) < 0.01));

const node3 = nearestNode(100, 100); // far off-grid
check("layout: nearestNode for off-grid point still returns something", node3 !== null);
if (node3) {
  check("layout: off-grid nearest node is on a road",
    X_ROADS.includes(node3.x) || Z_ROADS.includes(node3.z));
}

// ---- Building placement: doors project onto roads ------------------------------
for (const [id, pos] of Object.entries(BUILDING_POS)) {
  const door = buildingDoor(id);
  check(`layout: ${id} has a door`, door !== null);
  if (door) {
    // Door should project onto the nearest road axis
    const dx = Math.abs(door.x - pos.x);
    const dz = Math.abs(door.z - pos.z);
    // The door is on the road that is closer to the building
    check(`layout: ${id} door is on a road`,
      X_ROADS.includes(door.x) || Z_ROADS.includes(door.z),
      `door=(${door.x},${door.z}), building=(${pos.x},${pos.z})`);
  }
}

// ---- Plot management -----------------------------------------------------------
check("layout: 24 plots for connector district", PLOTS.length === 24);
check("layout: all plots have unique positions",
  new Set(PLOTS.map(p => `${p.x}:${p.z}`)).size === 24);

// Plots should be in the connector district west of the main grid
check("layout: plot X coordinates form 4 columns",
  new Set(PLOTS.map(p => p.x)).size === 4);
check("layout: plot Z coordinates form 6 rows",
  new Set(PLOTS.map(p => p.z)).size === 6);

// Plot width is defined
check("layout: plot width is defined", PLOT_W > 0);
check("layout: plot width is 7m", PLOT_W === 7);

// ---- Residential houses --------------------------------------------------------
check("layout: 6 houses in residential quarter", HOUSES.length === 6);
check("layout: all houses have position", HOUSES.every(h => h.x != null && h.z != null));
check("layout: houses are in the east", HOUSES.every(h => h.x > 0));

// ---- Parks ---------------------------------------------------------------------
check("layout: 3 parks", PARKS.length === 3);
check("layout: parks have positions and tree counts",
  PARKS.every(p => p.x != null && p.z != null && p.trees && p.trees > 0));

// ---- Water ---------------------------------------------------------------------
check("layout: water zone at Z=24", WATER_Z === 24);
check("layout: inWater at Z=30 is true (in water)", inWater(0, 30) === true);
check("layout: inWater at Z=20 is false (land)", inWater(0, 20) === false);
check("layout: inWater near pier is false (pier crosses water)", inWater(-5, 26) === false);
check("layout: inWater at water edge", inWater(0, WATER_Z - 1) === false);

// ---- Ground and road extents ---------------------------------------------------
check("layout: ground is large enough", GROUND_SIZE > 100);
check("layout: roads span the ground",
  Math.max(...X_ROADS) < GROUND_SIZE / 2 && Math.min(...X_ROADS) > -GROUND_SIZE / 2);

// ---- Path between buildings that have doors ------------------------------------
for (const id1 of Object.keys(BUILDING_POS)) {
  for (const id2 of Object.keys(BUILDING_POS)) {
    if (id1 === id2) continue;
    const door1 = buildingDoor(id1);
    const door2 = buildingDoor(id2);
    if (door1 && door2) {
      const path = findPath(door1.x, door1.z, door2.x, door2.z);
      check(`layout: path between ${id1} and ${id2} doors exists`, path.length >= 1);
    }
  }
}

console.log(failures === 0 ? "\nALL LAYOUT TESTS PASSED" : `\n${failures} LAYOUT TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
