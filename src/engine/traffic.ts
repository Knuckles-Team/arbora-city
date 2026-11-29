// Traffic simulation engine — road lane graph, vehicle lifecycle, congestion.
//
// Runs on a fixed timestep (60 Hz floor, 120 Hz average on the GPU runner).
// Vehicles move on a directed lane graph derived from the intersection network
// in layout.ts.  The car-following model is a simple safety-gap rule:
//   desired speed = speed limit of current segment
//   headway       = 1.5 s minimum time gap
//   min gap       = 2 m physical bumper-to-bumper clearance
//
// Congestion is computed per junction surface from the ratio of queued vehicles
// to the junction's capacity (number of approach lanes).

import {
  X_ROADS, Z_ROADS, ROAD_W,
  NODES, ADJ,
  buildingDoor, plotDoor, nearestNode, findPath,
  roadClassFor, roadClassForZ, roadClassFor as rcX,
  JunctionControl, junctionControl,
  zoneFor, economicTierFor, ZoneType,
  type RoadClass,
} from './layout.js';
import { world } from './sim.js';
import { bus, makeEvent } from './events.js';
import type { Character, Building, EventRecord } from './types.js';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

/** Directional segment identifier: from-node → to-node via `roadClassForZ`. */
export interface LaneSegment {
  from: { xi: number; zi: number };
  to:   { xi: number; zi: number };
  length: number;
  speedLimit: number;
  roadClass: RoadClass;
}

/** A vehicle in the traffic simulation. */
export interface Vehicle {
  id: string;
  kind: 'commuter' | 'freight' | 'construction';
  /** World-space position. */
  pos: { x: number; z: number };
  /** Heading in radians (0 = north / −Z). */
  heading: number;
  /** Speed in m/s. */
  speed: number;
  /** Current lane segment (null when waiting at a junction). */
  segment: LaneSegment | null;
  /** Waypoints to follow along the segment (array of [x,z]). */
  waypoints: [number, number][];
  /** Segment waypoint index. */
  wayIdx: number;
  /** Distance to vehicle ahead (m). */
  gap: number;
  /** Source building / character that spawned this vehicle. */
  origin: string;
  /** Destination building (id). */
  dest: string;
  /** Timestamp of last state transition. */
  spawnedAt: number;
  /** Events associated with this vehicle. */
  events: EventRecord[];
}

/** Per-junction congestion ratio 0…1 (0 = free flow, 1 = fully blocked). */
export interface CongestionMap {
  [junctionKey: string]: number;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Car-following desired time headway (seconds). */
const HEADWAY_S = 1.5;
/** Minimum bumper-to-bumper gap (metres). */
const MIN_GAP_M = 2;
/** Vehicle acceleration (m/s²). */
const ACCELERATION = 3.0;
/** Vehicle deceleration (m/s²). */
const DECELERATION = 5.0;
/** Max vehicle speed on city roads (m/s ≈ 60 km/h). */
const MAX_SPEED_MPS = 16.67;
/** Freight max speed (m/s ≈ 40 km/h). */
const FREIGHT_SPEED_MPS = 11.11;
/** Construction vehicle speed (m/s ≈ 20 km/h). */
const CONSTRUCTION_SPEED_MPS = 5.56;
/** Tick rate for traffic simulation (Hz). */
const TRAFFIC_HZ = 30;
/** Interval in seconds between traffic ticks. */
const TICK_INTERVAL = 1 / TRAFFIC_HZ;
/** How often to spawn vehicles (real seconds). */
const SPAWN_INTERVAL = 2;
/** Maximum vehicles in the simulation. */
const MAX_VEHICLES = 200;

/** Speed limit map by road class (m/s). */
const SPEED_LIMITS: Record<RoadClass, number> = {
  freeway:    33.33,   // 120 km/h
  tollway:    27.78,   // 100 km/h
  two_lane:   16.67,   // 60 km/h
  one_way:    13.89,   // 50 km/h
  dirt:       8.33,    // 30 km/h
  country:    5.56,    // 20 km/h
};

// ---------------------------------------------------------------------------
// Lane graph — derived from the intersection network
// ---------------------------------------------------------------------------

/**
 * Build a directed lane graph from the intersection nodes.
 * Each undirected edge becomes two directed lanes (one per direction).
 */
function buildLaneGraph(): LaneSegment[] {
  const segments: LaneSegment[] = [];
  for (const [key, neighbours] of ADJ) {
    const from = NODES.get(key);
    if (!from) continue;
    for (const nk of neighbours) {
      const to = NODES.get(nk);
      if (!to) continue;
      const dx = to.x - from.x;
      const dz = to.z - from.z;
      const dist = Math.hypot(dx, dz);
      if (dist === 0) continue;

      // Road class for the segment: use the X-road class for horizontal segments
      const roadClass = Math.abs(dx) >= Math.abs(dz)
        ? roadClassFor(from.x)
        : roadClassForZ(from.z);

      segments.push({
        from: { xi: from.xi, zi: from.zi },
        to:   { xi: to.xi, zi: to.zi },
        length: dist,
        speedLimit: SPEED_LIMITS[roadClass] ?? 10,
        roadClass,
      });
    }
  }
  return segments;
}

const LANE_GRAPH = buildLaneGraph();

// Adjacency lookup for the lane graph: from-node key → lane segments starting there.
const LANE_ADJ: Map<string, LaneSegment[]> = new Map();
for (const seg of LANE_GRAPH) {
  const k = `${seg.from.xi}:${seg.from.zi}`;
  if (!LANE_ADJ.has(k)) LANE_ADJ.set(k, []);
  LANE_ADJ.get(k)!.push(seg);
}

/**
 * Convert a LaneSegment into a sequence of [x, z] waypoints along its direction.
 * Adds a small lookahead point for heading alignment.
 */
function segmentWaypoints(seg: LaneSegment): [number, number][] {
  const dx = seg.to.x !== undefined
    ? NODES.get(`${seg.to.xi}:${seg.to.zi}`)?.x ?? 0
    : 0;
  const dz = seg.to.x !== undefined
    ? NODES.get(`${seg.to.xi}:${seg.to.zi}`)?.z ?? 0
    : 0;
  const fromNode = NODES.get(`${seg.from.xi}:${seg.from.zi}`);
  if (!fromNode) return [[0, 0]];
  const waypoints: [number, number][] = [];
  // Start from the edge of the junction surface
  const margin = ROAD_W / 2 + 0.1;
  const startX = fromNode.x;
  const startZ = fromNode.z;
  waypoints.push([startX, startZ]);

  // Add an intermediate point for smoother turning
  const midX = (startX + dx) / 2;
  const midZ = (startZ + dz) / 2;
  waypoints.push([midX, midZ]);
  waypoints.push([dx, dz]);
  return waypoints;
}

// Cache waypoint conversion
const WAYPOINT_CACHE = new Map<string, [number, number][]>();
function getWaypoints(seg: LaneSegment): [number, number][] {
  const key = `${seg.from.xi}:${seg.from.zi}->${seg.to.xi}:${seg.to.zi}`;
  if (!WAYPOINT_CACHE.has(key)) {
    const fromNode = NODES.get(`${seg.from.xi}:${seg.from.zi}`);
    const toNode = NODES.get(`${seg.to.xi}:${seg.to.zi}`);
    if (!fromNode || !toNode) return [[0, 0]];
    WAYPOINT_CACHE.set(key, [
      [fromNode.x, fromNode.z],
      [(fromNode.x + toNode.x) / 2, (fromNode.z + toNode.z) / 2],
      [toNode.x, toNode.z],
    ]);
  }
  return WAYPOINT_CACHE.get(key)!;
}

// ---------------------------------------------------------------------------
// Vehicle factory
// ---------------------------------------------------------------------------

let vehicleSeq = 0;

function makeVehicle(
  kind: 'commuter' | 'freight' | 'construction',
  origin: string,
  dest: string,
): Vehicle {
  const v: Vehicle = {
    id: `v-${++vehicleSeq}`,
    kind,
    pos: { x: 0, z: 0 },
    heading: 0,
    speed: 0,
    segment: null,
    waypoints: [],
    wayIdx: 0,
    gap: Infinity,
    origin,
    dest,
    spawnedAt: performance.now(),
    events: [],
  };
  return v;
}

/**
 * Pick an origin based on zone type.
 * Industrial zones produce freight vehicles; residential produces commuters.
 */
function pickOrigin(kind: 'freight' | 'commuter' | 'construction'): { x: number; z: number } {
  if (kind === 'freight') {
    // Industrial zone (west side, x < -20)
    const x = -55 - Math.random() * 25;
    const z = Z_ROADS[Math.floor(Math.random() * Z_ROADS.length)];
    return { x, z };
  }
  if (kind === 'commuter') {
    // Residential zone (east side, x > 20) — pick houses
    const houseIdx = Math.floor(Math.random() * 9); // houses + plots on east
    const houses = [
      { x: 24, z: -25 }, { x: 28, z: -25 },
      { x: 24, z: -15 }, { x: 28, z: -15 },
      { x: 24, z: -5 },  { x: 28, z: -5 },
      { x: 24, z: 5 },   { x: 28, z: 5 },
      { x: 24, z: 15 },  { x: 28, z: 15 },
    ];
    const h = houses[houseIdx % houses.length];
    return { x: h.x + (Math.random() - 0.5) * 2, z: h.z + (Math.random() - 0.5) * 2 };
  }
  // Construction: near the connector district
  return {
    x: -35 + Math.random() * 20,
    z: Z_ROADS[Math.floor(Math.random() * Z_ROADS.length)],
  };
}

/**
 * Pick a destination based on vehicle kind and economic state.
 * Freight → commercial/core buildings.
 * Commuters → core buildings, connector buildings.
 * Construction → connector buildings with empty plots.
 */
function pickDest(kind: 'freight' | 'commuter' | 'construction'): string {
  const buildings = Object.values(world.buildings);
  if (kind === 'freight') {
    // Industrial → commercial / core
    const commercial = buildings.filter(b => {
      const zone = zoneFor(b.x, b.z);
      return zone === 'commercial' || zone === 'core';
    });
    if (commercial.length) {
      const b = commercial[Math.floor(Math.random() * commercial.length)];
      return b.id;
    }
  }
  if (kind === 'construction') {
    // Find empty plots
    const emptyPlots = world.plots.filter(p => !p.buildingId && !p.construction);
    if (emptyPlots.length) {
      const p = emptyPlots[Math.floor(Math.random() * emptyPlots.length)];
      return `plot:${p.x}:${p.z}`;
    }
    // Fall back to any connector
    const connectors = buildings.filter(b => b.category === 'connector');
    if (connectors.length) {
      return connectors[Math.floor(Math.random() * connectors.length)].id;
    }
  }
  // Default: pick any core building
  const core = buildings.filter(b => b.category === 'core');
  if (core.length) {
    return core[Math.floor(Math.random() * core.length)].id;
  }
  return buildings[Math.floor(Math.random() * buildings.length)]?.id || 'arbora';
}

/**
 * Find a route from origin to destination through the lane graph.
 * Returns a path of lane segments and their waypoints.
 */
function findTrafficRoute(
  fromX: number, fromZ: number,
  toX: number, toZ: number,
): { segments: LaneSegment[]; waypoints: [number, number][][] } {
  const pathWaypoints = findPath(fromX, fromZ, toX, toZ);
  if (pathWaypoints.length < 2) {
    return { segments: [], waypoints: [] };
  }
  const segments: LaneSegment[] = [];
  const waypoints: [number, number][][] = [];

  for (let i = 0; i < pathWaypoints.length - 1; i++) {
    const [fx, fz] = pathWaypoints[i];
    const [tx, tz] = pathWaypoints[i + 1];
    const fromNode = nearestNode(fx, fz);
    const toNode = nearestNode(tx, tz);
    if (!fromNode || !toNode) continue;

    // Find the lane segment matching this transition
    const fromKey = `${fromNode.xi}:${fromNode.zi}`;
    const adj = LANE_ADJ.get(fromKey);
    if (!adj) continue;

    let bestSeg: LaneSegment | null = null;
    for (const seg of adj) {
      const segTo = NODES.get(`${seg.to.xi}:${seg.to.zi}`);
      if (segTo && Math.hypot(segTo.x - tx, segTo.z - tz) < 5) {
        bestSeg = seg;
        break;
      }
    }
    if (bestSeg) {
      segments.push(bestSeg);
      waypoints.push(getWaypoints(bestSeg));
    }
  }
  return { segments, waypoints };
}

// ---------------------------------------------------------------------------
// Vehicle spawning — economic state driven
// ---------------------------------------------------------------------------

/**
 * Compute economic vehicle spawn rates based on city state.
 * Higher economic activity → more vehicles.
 */
function spawnRatesForEconomicState(): { commuter: number; freight: number; construction: number } {
  // Base rates from number of active buildings and tasks
  const activeBuildings = Object.values(world.buildings).filter(b => b.online).length;
  const activeTasks = world.tasks.filter(t => t.state === 'active' || t.state === 'queued').length;
  const baseRate = 0.3 + (activeBuildings / 20) * 0.5 + activeTasks * 0.1;

  return {
    commuter: Math.min(baseRate * 1.5, 0.8),
    freight:  Math.min(baseRate * 0.6, 0.3),
    construction: Math.min(baseRate * 0.2, 0.1),
  };
}

let spawnAccumulator = 0;

function trySpawnVehicles(dtReal: number): void {
  if (world.characters.length === 0) return;

  spawnAccumulator += dtReal;
  if (spawnAccumulator < SPAWN_INTERVAL) return;
  spawnAccumulator = 0;

  const rates = spawnRatesForEconomicState();
  const types: Array<'commuter' | 'freight' | 'construction'> = [];

  if (Math.random() < rates.commuter * 3) types.push('commuter');
  if (Math.random() < rates.freight * 3) types.push('freight');
  if (Math.random() < rates.construction * 3) types.push('construction');

  for (const kind of types) {
    // Don't exceed max
    if (vehicles.length >= MAX_VEHICLES) {
      // Remove oldest
      vehicles.shift();
    }
    if (vehicles.length >= MAX_VEHICLES) continue;

    const origin = pickOrigin(kind);
    const dest = pickDest(kind);

    const route = findTrafficRoute(origin.x, origin.z, ...routeDestCoords(dest));
    if (route.segments.length === 0) continue;

    const v = makeVehicle(kind, `${origin.x}:${origin.z}`, dest);
    v.segment = route.segments[0];
    v.waypoints = route.waypoints[0] || [[origin.x, origin.z]];
    v.wayIdx = 0;
    v.pos = { x: v.waypoints[0]?.[0] ?? origin.x, z: v.waypoints[0]?.[1] ?? origin.z };

    // Compute initial heading toward first waypoint
    if (v.waypoints.length > 1) {
      const next = v.waypoints[1];
      v.heading = Math.atan2(next[0] - v.pos.x, next[1] - v.pos.z);
    }

    v.events.push({ type: 'vehicle.spawned', detail: `${kind} spawned on route` });
    bus.emit(makeEvent('vehicle.spawned', { vehicle: v.id, kind, origin, destination: dest }, `${kind} vehicle spawned`));
    vehicles.push(v);
  }
}

/**
 * Extract coordinate tuple from a destination identifier.
 */
function routeDestCoords(dest: string): [number, number] {
  if (dest.startsWith('plot:')) {
    const parts = dest.split(':');
    return [parseFloat(parts[1]) || 0, parseFloat(parts[2]) || 0];
  }
  // Try building lookup
  const b = world.buildings[dest];
  if (b) return [b.x, b.z];
  // Fall back to a random road intersection
  const xi = Math.floor(Math.random() * X_ROADS.length);
  const zi = Math.floor(Math.random() * Z_ROADS.length);
  return [X_ROADS[xi], Z_ROADS[zi]];
}

// ---------------------------------------------------------------------------
// Character commuting routes
// ---------------------------------------------------------------------------

/**
 * Give characters from residential zones a commuting route.
 * Commuters travel from homes to core/connector buildings during day hours.
 */
function generateCommutingRoutes(): void {
  for (const ch of world.characters) {
    if (ch.kind !== 'ai') continue;
    if (ch.state === 'sleeping') continue;

    // Assign commuter path from home to nearest core building
    const homeDoor = ch.homeDoor;
    const coreBuildings = Object.values(world.buildings).filter(b => b.category === 'core');
    if (!coreBuildings.length) continue;

    const dest = coreBuildings[Math.floor(Math.random() * coreBuildings.length)];
    const door = dest.door || { x: dest.x, z: dest.z };

    const path = findPath(homeDoor.x, homeDoor.z, door.x, door.z);
    if (path.length >= 2) {
      // Convert to lane segments
      const segments: LaneSegment[] = [];
      for (let i = 0; i < path.length - 1; i++) {
        const fromNode = nearestNode(path[i][0], path[i][1]);
        const toNode = nearestNode(path[i + 1][0], path[i + 1][1]);
        if (fromNode && toNode) {
          const fromKey = `${fromNode.xi}:${fromNode.zi}`;
          const adj = LANE_ADJ.get(fromKey);
          for (const seg of adj || []) {
            const segTo = NODES.get(`${seg.to.xi}:${seg.to.zi}`);
            if (segTo && Math.hypot(segTo.x - toNode.x, segTo.z - toNode.z) < 5) {
              segments.push(seg);
              break;
            }
          }
        }
      }
      if (segments.length > 0) {
        ch.path = path;
        ch.pathPos = 0;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Car-following logic
// ---------------------------------------------------------------------------

/**
 * Compute desired speed for a vehicle given the vehicle ahead.
 * Uses a simple safety-gap model:
 *   if gap >= safe_headway_distance: accelerate to speedLimit
 *   else: decelerate to match the gap
 */
function desiredSpeed(v: Vehicle, ahead: Vehicle | null): number {
  const speedLimit = v.segment?.speedLimit ?? 10;
  const maxSpeed = v.kind === 'freight' ? FREIGHT_SPEED_MPS
    : v.kind === 'construction' ? CONSTRUCTION_SPEED_MPS
    : MAX_SPEED_MPS;

  if (!ahead || ahead.speed >= v.speed) return Math.min(speedLimit, maxSpeed);

  const safeGap = HEADWAY_S * Math.max(v.speed, ahead.speed) + MIN_GAP_M;
  if (v.gap >= safeGap) return Math.min(speedLimit, maxSpeed);

  // Linear deceleration proportional to how tight the gap is
  const ratio = Math.max(0, v.gap / safeGap);
  return ahead.speed * (0.5 + 0.5 * ratio);
}

/**
 * Find the nearest vehicle ahead on the same or a connected segment.
 */
function findVehicleAhead(v: Vehicle): Vehicle | null {
  let best: Vehicle | null = null;
  let bestDist = Infinity;

  for (const other of vehicles) {
    if (other.id === v.id) continue;
    if (other.segment && v.segment && other.segment !== v.segment) {
      // Check if other is on a connected segment (ahead)
      const sameFrom = other.segment.from.xi === v.segment?.from.xi &&
                       other.segment.from.zi === v.segment?.from.zi;
      if (!sameFrom) continue;
    }
    const dist = Math.hypot(other.pos.x - v.pos.x, other.pos.z - v.pos.z);
    // Prefer vehicles ahead (same direction)
    const headingDiff = Math.abs(Math.cos(v.heading - other.heading));
    if (headingDiff < 0.5 && dist < bestDist) {
      bestDist = dist;
      best = other;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Main traffic tick
// ---------------------------------------------------------------------------

/**
 * Advance traffic simulation by `dt` real seconds.
 * Vehicles move along their lane segments, apply car-following rules,
 * and handle junction transitions.
 */
export function tickTraffic(dt: number): void {
  if (vehicles.length === 0) return;

  trySpawnVehicles(dt);

  // Sort vehicles by position along their path for efficient ahead-vehicle lookup.
  // For this small city, a simple O(n) scan is fine.

  for (const v of vehicles) {
    // --- Car-following: compute desired speed ---
    const ahead = findVehicleAhead(v);
    const targetSpeed = desiredSpeed(v, ahead);
    v.gap = ahead ? Math.hypot(ahead.pos.x - v.pos.x, ahead.pos.z - v.pos.z) : Infinity;

    // Accelerate / decelerate
    const accel = targetSpeed > v.speed ? ACCELERATION : -DECELERATION;
    const dtMax = Math.min(TICK_INTERVAL, dt);
    const newSpeed = v.speed + accel * dtMax;
    v.speed = Math.max(0, newSpeed);

    // --- Move along segment ---
    if (v.segment && v.waypoints.length > 0 && v.speed > 0.01) {
      const maxSpeed = v.kind === 'freight' ? FREIGHT_SPEED_MPS
        : v.kind === 'construction' ? CONSTRUCTION_SPEED_MPS
        : MAX_SPEED_MPS;
      v.speed = Math.min(v.speed, maxSpeed);

      const moveDist = v.speed * dtMax;
      let remaining = moveDist;

      while (remaining > 0.01 && v.wayIdx < v.waypoints.length - 1) {
        const wpA = v.waypoints[v.wayIdx];
        const wpB = v.waypoints[v.wayIdx + 1];
        const dx = wpB[0] - wpA[0];
        const dz = wpB[1] - wpA[1];
        const segLen = Math.hypot(dx, dz);
        const distToNext = Math.hypot(wpB[0] - v.pos.x, wpB[1] - v.pos.z);

        if (distToNext <= remaining) {
          // Reached next waypoint
          v.pos = { x: wpB[0], z: wpB[1] };
          v.wayIdx++;
          remaining -= distToNext;

          // Update heading
          if (v.wayIdx < v.waypoints.length - 1) {
            const nextWp = v.waypoints[v.wayIdx + 1];
            v.heading = Math.atan2(nextWp[0] - v.pos.x, nextWp[1] - v.pos.z);
          }

          // Check if we've completed the segment
          if (v.wayIdx >= v.waypoints.length - 1 && v.segment) {
            // Try to transition to next segment
            transitionToNextSegment(v);
          }
        } else {
          // Partial move
          const ratio = remaining / segLen;
          v.pos.x = wpA[0] + dx * ratio;
          v.pos.z = wpA[1] + dz * ratio;
          remaining = 0;
        }
      }

      // Update facing direction
      if (v.speed > 0.1) {
        v.facing = v.heading;
      }
    }

    // --- Junction surface logic ---
    if (v.speed < 0.5 && v.waypoints.length > 0 && v.wayIdx < v.waypoints.length - 1) {
      handleJunctionControl(v);
    }

    // --- Remove expired vehicles ---
    if (performance.now() - v.spawnedAt > 300_000) { // 5 min expiry
      v.events.push({ type: 'vehicle.expired', detail: 'Routed off network' });
    }
  }

  // --- Remove dead vehicles ---
  for (let i = vehicles.length - 1; i >= 0; i--) {
    if (vehicles[i].pos.x === 0 && vehicles[i].pos.z === 0 && vehicles[i].speed === 0) {
      // Check if truly stuck
      const v = vehicles[i];
      if (performance.now() - v.spawnedAt > 10_000) {
        vehicles.splice(i, 1);
      }
    }
  }
}

/**
 * Attempt to transition a vehicle to the next lane segment at a junction.
 * Uses junction control logic (stop, yield, uncontrolled, overpass).
 */
function transitionToNextSegment(v: Vehicle): void {
  if (!v.segment) return;

  const toNode = NODES.get(`${v.segment.to.xi}:${v.segment.to.zi}`);
  if (!toNode) return;

  const adj = LANE_ADJ.get(`${v.segment.to.xi}:${v.segment.to.zi}`);
  if (!adj || adj.length === 0) return;

  // Pick the best forward segment (least perpendicular turn)
  let best: LaneSegment | null = null;
  let bestAngle = Infinity;

  for (const seg of adj) {
    // Skip going back the way we came
    if (seg.from.xi === v.segment.from.xi && seg.from.zi === v.segment.from.zi) continue;

    // Compute angle to the segment's destination
    const segTo = NODES.get(`${seg.to.xi}:${seg.to.zi}`);
    if (!segTo) continue;
    const angle = Math.abs(Math.cos(v.heading) - Math.cos(
      Math.atan2(segTo.x - toNode.x, segTo.z - toNode.z)
    ));
    if (angle < bestAngle) {
      bestAngle = angle;
      best = seg;
    }
  }

  if (best) {
    v.segment = best;
    v.waypoints = getWaypoints(best);
    v.wayIdx = 0;

    if (v.waypoints.length > 1) {
      const next = v.waypoints[1];
      v.heading = Math.atan2(next[0] - v.pos.x, next[1] - v.pos.z);
    }

    // Apply junction delay for controlled intersections
    const xArm = v.segment.roadClass;
    const zArm = roadClassForZ(toNode.z);
    const control = junctionControl(xArm, zArm);
    if (control === 'stop_sign') {
      v.speed = Math.min(v.speed, 2); // Slow for stop sign
    } else if (control === 'yield_sign') {
      v.speed = Math.min(v.speed, 5); // Slow for yield
    }
    // Overpass: no delay (goes over)
  }
}

/**
 * Handle junction control surface effects on a vehicle.
 */
function handleJunctionControl(v: Vehicle): void {
  const node = nearestNode(v.pos.x, v.pos.z);
  if (!node) return;

  const fromNode = NODES.get(`${node.xi}:${node.zi}`);
  if (!fromNode) return;

  // Get road classes at this junction
  const xArm = roadClassFor(fromNode.x);
  const zArm = roadClassForZ(fromNode.z);
  const control = junctionControl(xArm, zArm);

  if (control === 'stop_sign') {
    // Full stop required
    v.speed = Math.min(v.speed, 1);
  } else if (control === 'yield_sign') {
    // Reduce speed
    v.speed = Math.min(v.speed, 4);
  }
}

// ---------------------------------------------------------------------------
// Congestion computation
// ---------------------------------------------------------------------------

/**
 * Compute congestion level for each junction.
 *
 * Congestion = (vehicles within R junction meters) / (capacity * buffer)
 * where capacity = number of approach lanes and buffer = 1.2x safety factor.
 *
 * Returns a map of junction keys → congestion ratio 0..1.
 */
export function getCongestion(): CongestionMap {
  const congestion: CongestionMap = {};
  const JUNCTION_RADIUS = 8; // metres within a junction count

  for (const [key, from] of NODES) {
    const nodeCount = vehicles.filter(v =>
      Math.hypot(v.pos.x - from.x, v.pos.z - from.z) < JUNCTION_RADIUS
    ).length;

    // Capacity: number of approach lanes (usually 2 for two-way, 1 for one-way)
    const roadClass = roadClassFor(from.x);
    const zClass = roadClassForZ(from.z);
    let capacity = 2; // default two-lane
    if (roadClass === 'one_way' || zClass === 'one_way') capacity = 1;
    if (roadClass === 'freeway' || zClass === 'freeway') capacity = 3;

    const ratio = Math.min(1, nodeCount / (capacity * 1.5));
    congestion[key] = ratio;
  }

  return congestion;
}

// ---------------------------------------------------------------------------
// Vehicle management
// ---------------------------------------------------------------------------

/** All active vehicles. */
const vehicles: Vehicle[] = [];

/**
 * Get all active vehicles (read-only reference).
 */
export function getVehicles(): ReadonlyArray<Vehicle> {
  return vehicles;
}

/**
 * Remove a vehicle by ID. Returns true if found.
 */
export function removeVehicle(id: string): boolean {
  const idx = vehicles.findIndex(v => v.id === id);
  if (idx >= 0) {
    vehicles[idx].events.push({ type: 'vehicle.removed', detail: 'Removed from simulation' });
    vehicles.splice(idx, 1);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Rendering helpers
// ---------------------------------------------------------------------------

/**
 * Render traffic as simple shapes on the canvas.
 * Used by 2D schematic renderer; 3D renderer uses its own geometry.
 */
export function render(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  for (const v of vehicles) {
    const hue = v.kind === 'commuter' ? 200 : v.kind === 'freight' ? 30 : 120;
    ctx.fillStyle = `hsl(${hue}, 60%, 50%)`;
    ctx.beginPath();
    ctx.arc(v.pos.x, v.pos.z, 2, 0, Math.PI * 2);
    ctx.fill();

    // Direction indicator
    ctx.strokeStyle = `hsl(${hue}, 60%, 30%)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(v.pos.x, v.pos.z);
    ctx.lineTo(
      v.pos.x + Math.sin(v.heading) * 4,
      v.pos.z - Math.cos(v.heading) * 4,
    );
    ctx.stroke();
  }

  // Congestion overlay at junctions
  const congestion = getCongestion();
  for (const [key, ratio] of Object.entries(congestion)) {
    if (ratio < 0.5) continue;
    const [xiStr, ziStr] = key.split(':');
    const xi = parseInt(xiStr);
    const zi = parseInt(ziStr);
    const node = NODES.get(key);
    if (!node) continue;

    const alpha = (ratio - 0.5) * 0.4;
    ctx.fillStyle = `rgba(255, 0, 0, ${alpha})`;
    ctx.beginPath();
    ctx.arc(node.x, node.z, ROAD_W + 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Get a summary of traffic state for the performance monitor.
 */
export function getTrafficSummary(): {
  vehicleCount: number;
  averageSpeed: number;
  congestionCount: number;
  congestionAvg: number;
} {
  const vehiclesArr = getVehicles();
  const avgSpeed = vehiclesArr.length > 0
    ? vehiclesArr.reduce((s, v) => s + v.speed, 0) / vehiclesArr.length
    : 0;

  const congestion = getCongestion();
  const congestedJunctions = Object.values(congestion).filter(r => r > 0.5);

  return {
    vehicleCount: vehiclesArr.length,
    averageSpeed: avgSpeed,
    congestionCount: congestedJunctions.length,
    congestionAvg: congestedJunctions.length > 0
      ? congestedJunctions.reduce((s, r) => s + r, 0) / congestedJunctions.length
      : 0,
  };
}

// ---------------------------------------------------------------------------
// Validate that routes are valid against the physical network
// ---------------------------------------------------------------------------

/**
 * Verify that a path stays on the road network.
 * Returns false if any waypoint is too far from a road node.
 */
export function validateRoute(path: [number, number][]): boolean {
  for (const [x, z] of path) {
    const node = nearestNode(x, z);
    if (!node) return false;
    const dist = Math.hypot(x - node.x, z - node.z);
    if (dist > ROAD_W * 2) return false;
  }
  return true;
}

/**
 * Check if a position is on-road (near a road node).
 */
export function onRoad(x: number, z: number): boolean {
  const node = nearestNode(x, z);
  if (!node) return false;
  return Math.hypot(x - node.x, z - node.z) < ROAD_W * 2;
}

// ---------------------------------------------------------------------------
// Types are already exported at their definition sites above.
// ---------------------------------------------------------------------------

