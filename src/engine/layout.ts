// City geometry shared by the 3D and 2D renderers and the simulation.
// Units are metres. +Z is "south" (the waterfront), +X is "east".

// ---- Road network -----------------------------------------------------------

export const X_ROADS = [-50, -40, -30, -20, -10, 0, 10, 20, 30];
export const Z_ROADS = [-30, -20, -10, 0, 10, 20];
export const ROAD_W = 2.6;
export const WATER_Z = 24;          // shoreline
export const GROUND_SIZE = 140;

// ---- Building positions (core landmarks) -------------------------------------

export const BUILDING_POS: { [id: string]: { x: number; z: number; w: number; d: number } } = {
  arbora:    { x: 0,   z: 0,   w: 14, d: 14 },
  medulla:   { x: -15, z: -15, w: 9,  d: 9  },
  meristem:  { x: 15,  z: -15, w: 10, d: 8  },
  overstory: { x: 15,  z: 15,  w: 7,  d: 7  },
  tuig:      { x: -15, z: 15,  w: 5,  d: 5  },
  axil:      { x: 15,  z: 5,   w: 6,  d: 6  },
  scion:     { x: -5,  z: 15,  w: 8,  d: 6  },
};

// ---- Connector district plots ------------------------------------------------

export const PLOTS: { x: number; z: number }[] = [
  { x: -25, z: -25 }, { x: -25, z: -15 }, { x: -25, z: -5 }, { x: -25, z: 5 }, { x: -25, z: 15 }, { x: -25, z: 25 },
  { x: -35, z: -25 }, { x: -35, z: -15 }, { x: -35, z: -5 }, { x: -35, z: 5 }, { x: -35, z: 15 }, { x: -35, z: 25 },
  { x: -45, z: -25 }, { x: -45, z: -15 }, { x: -45, z: -5 }, { x: -45, z: 5 }, { x: -45, z: 15 }, { x: -45, z: 25 },
  { x: -55, z: -25 }, { x: -55, z: -15 }, { x: -55, z: -5 }, { x: -55, z: 5 }, { x: -55, z: 15 }, { x: -55, z: 25 },
];
export const PLOT_W = 7;

// ---- Residential quarter -----------------------------------------------------

export const HOUSES: { x: number; z: number }[] = [
  { x: 24, z: -25 }, { x: 28, z: -25 },
  { x: 24, z: -15 }, { x: 28, z: -15 },
  { x: 24, z: -5 },  { x: 28, z: -5 },
];

export const PARKS: { x: number; z: number; trees: number }[] = [
  { x: 15, z: -5,  trees: 5 },
  { x: 25, z: 15,  trees: 6 },
  { x: -5, z: -25, trees: 5 },
];

// ---- Pier and ships ----------------------------------------------------------

export const PIER = { x: -5, z0: WATER_Z, z1: WATER_Z + 7, w: 2.4 };
export const SHIPS: { x: number; z: number }[] = [
  { x: -10, z: WATER_Z + 3.5 },
  { x: -0.5, z: WATER_Z + 4.5 },
];

// ---- Path graph --------------------------------------------------------------

const nodeKey = (xi: number, zi: number) => `${xi}:${zi}`;
const NODES: Map<string, { xi: number; zi: number; x: number; z: number }> = new Map();
for (let xi = 0; xi < X_ROADS.length; xi++)
  for (let zi = 0; zi < Z_ROADS.length; zi++)
    NODES.set(nodeKey(xi, zi), { xi, zi, x: X_ROADS[xi], z: Z_ROADS[zi] });

const ADJ: Map<string, string[]> = new Map();
for (const [k, n] of NODES) {
  const list: string[] = [];
  if (n.xi > 0) list.push(nodeKey(n.xi - 1, n.zi));
  if (n.xi < X_ROADS.length - 1) list.push(nodeKey(n.xi + 1, n.zi));
  if (n.zi > 0) list.push(nodeKey(n.xi, n.zi - 1));
  if (n.zi < Z_ROADS.length - 1) list.push(nodeKey(n.xi, n.zi + 1));
  ADJ.set(k, list);
}

// ---- Building door projection ------------------------------------------------

export function buildingDoor(id: string): { x: number; z: number } | null {
  const b = BUILDING_POS[id];
  if (!b) return null;
  const dx = Math.min(...X_ROADS.map(r => Math.abs(b.x - r)));
  const dz = Math.min(...Z_ROADS.map(r => Math.abs(b.z - r)));
  if (dx <= dz) {
    const rx = X_ROADS.reduce((a, c) => Math.abs(c - b.x) < Math.abs(a - b.x) ? c : a);
    return { x: rx, z: b.z };
  }
  const rz = Z_ROADS.reduce((a, c) => Math.abs(c - b.z) < Math.abs(a - b.z) ? c : a);
  return { x: b.x, z: rz };
}

// ---- Plot door projection ----------------------------------------------------

export function plotDoor(plot: { x: number; z: number }): { x: number; z: number } {
  const dx = Math.min(...X_ROADS.map(r => Math.abs(plot.x - r)));
  const dz = Math.min(...Z_ROADS.map(r => Math.abs(plot.z - r)));
  if (dx <= dz) {
    const rx = X_ROADS.reduce((a, c) => Math.abs(c - plot.x) < Math.abs(a - plot.x) ? c : a);
    return { x: rx, z: plot.z };
  }
  const rz = Z_ROADS.reduce((a, c) => Math.abs(c - plot.z) < Math.abs(a - plot.z) ? c : a);
  return { x: plot.x, z: rz };
}

// ---- Pathfinding -------------------------------------------------------------

export function nearestNode(x: number, z: number): { xi: number; zi: number; x: number; z: number } | null {
  let best: { xi: number; zi: number; x: number; z: number } | null = null;
  let bd = Infinity;
  for (const [, n] of NODES) {
    const d = (n.x - x) ** 2 + (n.z - z) ** 2;
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

// BFS over the intersection graph. Returns an array of [x, z] waypoints.
export function findPath(fromX: number, fromZ: number, toX: number, toZ: number): [number, number][] {
  const start = nearestNode(fromX, fromZ);
  const end = nearestNode(toX, toZ);
  if (!start || !end) return [[toX, toZ]];
  const key = (n: { xi: number; zi: number }) => nodeKey(n.xi, n.zi);
  const prev = new Map<string, string | null>([[key(start), null]]);
  const queue = [start];
  while (queue.length) {
    const n = queue.shift()!;
    if (n === end) break;
    for (const nk of ADJ.get(key(n)) ?? []) {
      if (!prev.has(nk)) {
        prev.set(nk, key(n));
        queue.push(NODES.get(nk)!);
      }
    }
  }
  if (!prev.has(key(end))) return [[toX, toZ]]; // fallback: straight line
  const chain: string[] = [];
  for (let k = key(end); k; k = prev.get(k) ?? '') chain.unshift(k);
  const out: [number, number][] = [];
  for (const k of chain) {
    const n = NODES.get(k)!;
    const last = out[out.length - 1];
    if (!last || Math.hypot(last[0] - n.x, last[1] - n.z) > 0.5) out.push([n.x, n.z]);
  }
  return out;
}

// ---- Water walkability -------------------------------------------------------

export function inWater(x: number, z: number): boolean {
  return z > WATER_Z - 0.5 && !(Math.abs(x - PIER.x) < PIER.w / 2 && z >= PIER.z0 && z <= PIER.z1);
}

// ---- Terrain height (simple analytical) -------------------------------------

export function terrainHeight(x: number, z: number): number {
  // Water is at 0, land rises above it
  if (z >= WATER_Z) return 0;
  const distFromWater = WATER_Z - z;
  return Math.max(0, distFromWater * 0.02);
}

export function isDryFootprint(x: number, z: number, w: number, d: number): boolean {
  // Check all four corners
  const halfW = w / 2, halfD = d / 2;
  return !inWater(x - halfW, z - halfD) &&
         !inWater(x + halfW, z - halfD) &&
         !inWater(x - halfW, z + halfD) &&
         !inWater(x + halfW, z + halfD);
}

// ---- Road classes -----------------------------------------------------------

export type RoadClass = 'freeway' | 'tollway' | 'one_way' | 'two_lane' | 'dirt' | 'country';

export function roadClassFor(x: number): RoadClass {
  // Main arterials
  if (X_ROADS.includes(Math.round(x))) {
    if (Math.abs(x) <= 10) return 'one_way';     // central district: one-way
    if (Math.abs(x) <= 20) return 'two_lane';     // inner ring
    return 'dirt';                                  // outer roads
  }
  return 'country';
}

export function roadClassForZ(z: number): RoadClass {
  if (Z_ROADS.includes(Math.round(z))) {
    if (Math.abs(z) <= 10) return 'two_lane';
    if (Math.abs(z) <= 20) return 'one_way';
    return 'dirt';
  }
  return 'country';
}

// ---- Junction control logic -------------------------------------------------

export type JunctionControl = 'stop_sign' | 'yield_sign' | 'uncontrolled' | 'overpass';

export function junctionControl(xArm: RoadClass, zArm: RoadClass): JunctionControl {
  // Freeway/tollway crosses over
  if (xArm === 'freeway' || zArm === 'freeway') return 'overpass';
  // Stop sign when every arm is dirt/country
  if ((xArm === 'dirt' || xArm === 'country') && (zArm === 'dirt' || zArm === 'country')) return 'stop_sign';
  // Yield on minor arm joining larger road
  if (zArm === 'one_way' || zArm === 'two_lane') return 'yield_sign';
  return 'uncontrolled';
}

// ---- Zoning and density -----------------------------------------------------

export type ZoneType = 'core' | 'commercial' | 'residential' | 'industrial' | 'park' | 'water';

export function zoneFor(x: number, z: number): ZoneType {
  if (z >= WATER_Z - 2) return 'water';
  // Parks
  for (const pk of PARKS) {
    if (Math.hypot(x - pk.x, z - pk.z) < 5) return 'park';
  }
  // Core (central district)
  if (Math.abs(x) <= 15 && Math.abs(z) <= 15) return 'core';
  // Residential (east)
  if (x > 20) return 'residential';
  // Connector district (west)
  if (x < -20) return 'industrial';
  // Commercial: mixed-use ring
  return 'commercial';
}

// ---- Economic tiers --------------------------------------------------------

export type EconomicTier = 'high' | 'medium' | 'low';

export function economicTierFor(zone: ZoneType): EconomicTier {
  switch (zone) {
    case 'core': return 'high';
    case 'commercial': return 'medium';
    case 'residential': return 'medium';
    case 'industrial': return 'low';
    default: return 'low';
  }
}

// ---- Service coverage ------------------------------------------------------

export interface ServiceCoverage {
  type: string;
  radius: number;
  capacity: number;
  currentLoad: number;
}

export function computeServiceCoverage(buildings: { id: string; x: number; z: number; category: string }[], radius: number = 12): ServiceCoverage[] {
  const coreBuildings = buildings.filter(b => b.category === 'core');
  return coreBuildings.map(b => ({
    type: b.id,
    radius,
    capacity: radius * 2,
    currentLoad: 0,
  }));
}

export function coverageForPoint(x: number, z: number, coverages: ServiceCoverage[]): number {
  let maxCoverage = 0;
  for (const c of coverages) {
    const dist = Math.hypot(x - 0, z - 0); // Simplified: check distance from nearest service
    const coverage = Math.max(0, 1 - dist / c.radius);
    maxCoverage = Math.max(maxCoverage, coverage);
  }
  return maxCoverage;
}
