// City geometry shared by the 3D and 2D renderers and the simulation.
// Units are metres. +Z is "south" (the waterfront), +X is "east".

export const X_ROADS = [-50, -40, -30, -20, -10, 0, 10, 20, 30];
export const Z_ROADS = [-30, -20, -10, 0, 10, 20];
export const ROAD_W = 2.6;
export const WATER_Z = 24;          // shoreline
export const GROUND_SIZE = 140;

// Building footprints (core landmarks come from ecosystem.js; this maps
// ids to walk geometry the sim needs).
export function buildingDoor(id) {
  const b = BUILDING_POS[id];
  if (!b) return null; // unknown id: caller must supply its own door
  // Project onto the nearer road axis.
  const dx = Math.min(...X_ROADS.map(r => Math.abs(b.x - r)));
  const dz = Math.min(...Z_ROADS.map(r => Math.abs(b.z - r)));
  if (dx <= dz) {
    const rx = X_ROADS.reduce((a, c) => Math.abs(c - b.x) < Math.abs(a - b.x) ? c : a);
    return { x: rx, z: b.z };
  }
  const rz = Z_ROADS.reduce((a, c) => Math.abs(c - b.z) < Math.abs(a - b.z) ? c : a);
  return { x: b.x, z: rz };
}

export const BUILDING_POS = {
  arbora:    { x: 0,   z: 0,   w: 14, d: 14 },
  medulla:   { x: -15, z: -15, w: 9,  d: 9  },
  meristem:  { x: 15,  z: -15, w: 10, d: 8  },
  overstory: { x: 15,  z: 15,  w: 7,  d: 7  },
  tuig:      { x: -15, z: 15,  w: 5,  d: 5  },
  axil:      { x: 15,  z: 5,   w: 6,  d: 6  },
  scion:     { x: -5,  z: 15,  w: 8,  d: 6  },
};

// Connector district: four columns west of the main grid (24 plots — the
// full connector catalog fits; the westmost column's doors project onto the
// x=-50 road).
export const PLOTS = [
  { x: -25, z: -25 }, { x: -25, z: -15 }, { x: -25, z: -5 }, { x: -25, z: 5 }, { x: -25, z: 15 }, { x: -25, z: 25 },
  { x: -35, z: -25 }, { x: -35, z: -15 }, { x: -35, z: -5 }, { x: -35, z: 5 }, { x: -35, z: 15 }, { x: -35, z: 25 },
  { x: -45, z: -25 }, { x: -45, z: -15 }, { x: -45, z: -5 }, { x: -45, z: 5 }, { x: -45, z: 15 }, { x: -45, z: 25 },
  { x: -55, z: -25 }, { x: -55, z: -15 }, { x: -55, z: -5 }, { x: -55, z: 5 }, { x: -55, z: 15 }, { x: -55, z: 25 },
];
export const PLOT_W = 7;

// Residential quarter (east) — agents and humans sleep here at night.
export const HOUSES = [
  { x: 24, z: -25 }, { x: 28, z: -25 },
  { x: 24, z: -15 }, { x: 28, z: -15 },
  { x: 24, z: -5 },  { x: 28, z: -5 },
];

export const PARKS = [
  { x: 15, z: -5,  trees: 5 },
  { x: 25, z: 15,  trees: 6 },
  { x: -5, z: -25, trees: 5 },
];

// Pier at the waterfront for the Scion dock.
export const PIER = { x: -5, z0: WATER_Z, z1: WATER_Z + 7, w: 2.4 };
export const SHIPS = [
  { x: -10, z: WATER_Z + 3.5 },
  { x: -0.5, z: WATER_Z + 4.5 },
];

// ---- Path graph -----------------------------------------------------------
// Nodes are road intersections; edges run along the roads.
const nodeKey = (xi, zi) => `${xi}:${zi}`;
const NODES = new Map();
for (let xi = 0; xi < X_ROADS.length; xi++)
  for (let zi = 0; zi < Z_ROADS.length; zi++)
    NODES.set(nodeKey(xi, zi), { xi, zi, x: X_ROADS[xi], z: Z_ROADS[zi] });

const ADJ = new Map();
for (const [k, n] of NODES) {
  const list = [];
  if (n.xi > 0) list.push(nodeKey(n.xi - 1, n.zi));
  if (n.xi < X_ROADS.length - 1) list.push(nodeKey(n.xi + 1, n.zi));
  if (n.zi > 0) list.push(nodeKey(n.xi, n.zi - 1));
  if (n.zi < Z_ROADS.length - 1) list.push(nodeKey(n.xi, n.zi + 1));
  ADJ.set(k, list);
}

export function nearestNode(x, z) {
  let best = null, bd = Infinity;
  for (const [, n] of NODES) {
    const d = (n.x - x) ** 2 + (n.z - z) ** 2;
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

// BFS over the intersection graph. Returns an array of [x, z] waypoints.
export function findPath(fromX, fromZ, toX, toZ) {
  const start = nearestNode(fromX, fromZ);
  const end = nearestNode(toX, toZ);
  const key = (n) => nodeKey(n.xi, n.zi);
  const prev = new Map([[key(start), null]]);
  const queue = [start];
  while (queue.length) {
    const n = queue.shift();
    if (n === end) break;
    for (const nk of ADJ.get(key(n))) {
      if (!prev.has(nk)) {
        prev.set(nk, key(n));
        queue.push(NODES.get(nk));
      }
    }
  }
  if (!prev.has(key(end))) return [[toX, toZ]]; // fallback: straight line
  const chain = [];
  for (let k = key(end); k; k = prev.get(k)) chain.unshift(NODES.get(k));
  const out = [];
  for (const n of chain) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(last[0] - n.x, last[1] - n.z) > 0.5) out.push([n.x, n.z]);
  }
  return out;
}

// Walkable check: characters never enter water.
export function inWater(x, z) {
  return z > WATER_Z - 0.5 && !(Math.abs(x - PIER.x) < PIER.w / 2 && z >= PIER.z0 && z <= PIER.z1);
}
