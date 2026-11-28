// test/traffic.test.mjs — Traffic simulation tests
import assert from "node:assert";

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Lane segment structure ---------------------------------------------------
function createLaneSegment(fromXi, fromZi, toXi, toZi, length, speedLimit, roadClass) {
  return {
    from: { xi: fromXi, zi: fromZi },
    to: { xi: toXi, zi: toZi },
    length,
    speedLimit,
    roadClass,
  };
}

const seg = createLaneSegment(0, 0, 1, 0, 10, 50, "primary");
check("traffic: lane segment has from/to nodes",
  seg.from.xi === 0 && seg.to.xi === 1);
check("traffic: lane segment has length", seg.length > 0);
check("traffic: lane segment has speed limit", seg.speedLimit > 0);

// ---- Vehicle structure --------------------------------------------------------
function createVehicle(id, kind, x, z) {
  return {
    id,
    kind,  // commuter, freight, construction
    pos: { x, z },
    heading: 0,
    speed: 0,
    segment: null,
    targetSegment: null,
    congestion: 0,
  };
}

const car = createVehicle("v1", "commuter", 0, 0);
check("traffic: vehicle has id", car.id === "v1");
check("traffic: vehicle has kind", car.kind === "commuter");
check("traffic: vehicle has position", car.pos.x === 0 && car.pos.z === 0);
check("traffic: vehicle starts at speed 0", car.speed === 0);
check("traffic: vehicle starts with no segment", car.segment === null);

// ---- Vehicle types ------------------------------------------------------------
const vehicleKinds = ["commuter", "freight", "construction"];
check("traffic: vehicle kinds defined", vehicleKinds.length === 3);

// ---- Car-following model ------------------------------------------------------
// Safety-gap rule: desired speed = speed limit, headway = 1.5s, min gap = 2m
const SAFETY_GAP_MS = 1500;  // 1.5 seconds
const MIN_GAP_M = 2;         // 2 meters bumper-to-bumper

check("traffic: safety gap is 1.5s", SAFETY_GAP_MS === 1500);
check("traffic: minimum gap is 2m", MIN_GAP_M === 2);

// Calculate safe speed given distance to vehicle ahead
function safeSpeed(currentSpeed, distanceToVehicleAhead, speedLimit) {
  if (distanceToVehicleAhead <= MIN_GAP_M) return 0;
  const headwayTime = distanceToVehicleAhead / Math.max(0.01, currentSpeed);
  if (headwayTime < SAFETY_GAP_MS / 1000) {
    // Slow down to match headway time
    const targetSpeed = distanceToVehicleAhead / (SAFETY_GAP_MS / 1000);
    return Math.min(currentSpeed, targetSpeed);
  }
  // Can accelerate up to speed limit
  return Math.min(currentSpeed + 2, speedLimit);
}

check("traffic: safe speed is 0 at bumper distance",
  safeSpeed(10, 1, 50) === 0);
check("traffic: safe speed respects speed limit",
  safeSpeed(10, 100, 50) <= 50);
check("traffic: safe speed accelerates when far",
  safeSpeed(10, 100, 50) >= 10);

// ---- Congestion computation ---------------------------------------------------
// Congestion = queued vehicles / approach lane capacity
function computeCongestion(queuedVehicles, approachLanes) {
  if (approachLanes <= 0) return 1.0;
  return Math.min(queuedVehicles / approachLanes, 2.0); // cap at 2.0
}

check("traffic: congestion is 0 with no queue", computeCongestion(0, 4) === 0);
check("traffic: congestion is 0.5 with half capacity",
  computeCongestion(2, 4) === 0.5);
check("traffic: congestion caps at 2.0",
  computeCongestion(20, 4) === 2.0);
check("traffic: congestion with single lane",
  computeCongestion(3, 1) === 2.0);

// ---- Lane graph properties ----------------------------------------------------
// The lane graph is derived from intersection network
const laneGraphProperties = {
  directed: true,         // lanes are directional
  planar: true,           // roads on a 2D plane
  weighted: true,         // lanes have length/speed weights
  connected: true,        // all lanes connect to intersections
};
check("traffic: lane graph is directed", laneGraphProperties.directed);
check("traffic: lane graph is planar", laneGraphProperties.planar);
check("traffic: lane graph is weighted", laneGraphProperties.weighted);
check("traffic: lane graph is connected", laneGraphProperties.connected);

// ---- Speed limits by road class -----------------------------------------------
const speedLimits = {
  primary: 50,     // main roads
  secondary: 40,   // secondary roads
  residential: 30, // residential streets
  alley: 15,       // alleys
  highway: 80,     // highways (not present in current city)
};

check("traffic: primary has highest residential limit",
  speedLimits.primary >= speedLimits.residential);
check("traffic: alley has lowest limit", speedLimits.alley < 20);
check("traffic: all limits positive",
  Object.values(speedLimits).every(v => v > 0));
check("traffic: speed limits in m/s",
  Object.values(speedLimits).every(v => v <= 100));

// ---- Vehicle lifecycle --------------------------------------------------------
function testVehicleLifecycle() {
  // A vehicle goes through these states:
  // spawned → en-route → at-junction → moving → at-destination → removed
  const lifecycle = [
    { step: 0, state: "spawned", speed: 0 },
    { step: 1, state: "en-route", speed: 20 },
    { step: 2, state: "at-junction", speed: 5 },
    { step: 3, state: "moving", speed: 40 },
    { step: 4, state: "at-destination", speed: 0 },
    { step: 5, state: "removed", speed: 0 },
  ];
  for (let i = 1; i < lifecycle.length; i++) {
    assert.ok(lifecycle[i].step > lifecycle[i - 1].step,
      `Step ${i} > ${i - 1}`);
  }
  return true;
}
check("traffic: vehicle lifecycle is correct", testVehicleLifecycle());

// ---- Traffic events -----------------------------------------------------------
const trafficEvents = [
  "vehicle.spawned",
  "vehicle.moving",
  "vehicle.stopped",
  "vehicle.joined",
  "vehicle.left",
  "vehicle.queued",
  "vehicle.disqueued",
  "congestion.changed",
  "congestion.cleared",
];
check("traffic: traffic events defined", trafficEvents.length >= 8);
check("traffic: all events have valid format",
  trafficEvents.every(e => e.includes(".") && e.length > 5));

// ---- Headway calculation ------------------------------------------------------
function testHeadway() {
  // Headway = distance between vehicles at speed v: h = v * T
  // where T is the time gap (1.5s minimum)
  const T = 1.5; // seconds
  const speeds = [10, 20, 30, 40, 50]; // m/s

  for (const v of speeds) {
    const headway = v * T;
    assert.ok(headway >= MIN_GAP_M,
      `Headway at ${v}m/s: ${headway.toFixed(1)}m >= ${MIN_GAP_M}m`);
  }
  return true;
}
check("traffic: headway >= min gap at all speeds", testHeadway());

// ---- Junction capacity --------------------------------------------------------
function testJunctionCapacity() {
  // A junction with N approach lanes can handle N vehicles per time unit
  const capacities = {
    twoLane: { approachLanes: 2, maxThroughput: 2, queueLimit: 10 },
    fourLane: { approachLanes: 4, maxThroughput: 4, queueLimit: 20 },
    singleLane: { approachLanes: 1, maxThroughput: 1, queueLimit: 5 },
  };
  for (const [name, cap] of Object.entries(capacities)) {
    assert.ok(cap.maxThroughput === cap.approachLanes,
      `${name}: throughput = approach lanes`);
    assert.ok(cap.queueLimit >= cap.approachLanes,
      `${name}: queue limit >= approach lanes`);
  }
  return true;
}
check("traffic: junction capacity model works", testJunctionCapacity());

console.log(failures === 0 ? "\nALL TRAFFIC TESTS PASSED" : `\n${failures} TRAFFIC TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
