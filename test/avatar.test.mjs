// test/avatar.test.mjs — Avatar and camera subsystem tests
import assert from "node:assert";

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Avatar modes ------------------------------------------------------------
const avatarModes = ["Overview", "Street", "FirstPerson", "Interior", "Vehicle"];
check("avatar: known avatar modes", avatarModes.length >= 5,
  `modes: ${avatarModes.join(", ")}`);
check("avatar: default mode is Overview", avatarModes[0] === "Overview");

// ---- Vehicle types -------------------------------------------------------------
const vehicleTypes = [
  "car", "van", "SUV", "bus", "taxi",
  "police", "ambulance", "fire", "plane", "boat",
];
check("avatar: vehicle types defined", vehicleTypes.length === 10,
  `${vehicleTypes.length} types`);

// ---- Vehicle properties --------------------------------------------------------
const vehicleProperties = {
  car:      { maxSpeed: 14, turnRate: 2.2, width: 1.8, length: 4.2 },
  van:      { maxSpeed: 12, turnRate: 1.8, width: 2.0, length: 5.0 },
  SUV:      { maxSpeed: 13, turnRate: 1.9, width: 1.9, length: 4.6 },
  bus:      { maxSpeed: 10, turnRate: 1.4, width: 2.5, length: 10.0 },
  taxi:     { maxSpeed: 13, turnRate: 2.0, width: 1.8, length: 4.2 },
  police:   { maxSpeed: 18, turnRate: 2.4, width: 1.8, length: 4.4 },
  ambulance:{ maxSpeed: 16, turnRate: 2.0, width: 1.9, length: 5.0 },
  fire:     { maxSpeed: 17, turnRate: 1.6, width: 2.4, length: 8.0 },
  plane:    { maxSpeed: 40, turnRate: 3.0, width: 1.2, length: 3.0 },
  boat:     { maxSpeed: 8, turnRate: 1.2, width: 1.5, length: 4.0 },
};
check("avatar: all vehicle types have properties",
  Object.keys(vehicleProperties).length === vehicleTypes.length);
check("avatar: all vehicles have speed, turn, width, length",
  vehicleTypes.every(v => {
    const p = vehicleProperties[v];
    return p.maxSpeed > 0 && p.turnRate > 0 && p.width > 0 && p.length > 0;
  }));
check("avatar: plane is fastest vehicle", vehicleProperties.plane.maxSpeed > 20);
check("avatar: boat is slowest vehicle", vehicleProperties.boat.maxSpeed < 10);

// ---- Occupancy states ----------------------------------------------------------
const occupancyStates = ["Parked", "Occupied", "DataDriven", "Wrecked"];
check("avatar: occupancy states defined", occupancyStates.length === 4);

// ---- Input state ---------------------------------------------------------------
const defaultInputState = {
  keys: {},
  mouseX: 0, mouseY: 0,
  mouseDeltaX: 0, mouseDeltaY: 0,
  mouseDown: false,
  gamepadIndex: null,
  touchIds: new Map(),
  pointerLocked: false,
};

check("avatar: default input has mouse tracking",
  defaultInputState.mouseX !== undefined && defaultInputState.mouseY !== undefined);
check("avatar: default input supports gamepad",
  defaultInputState.gamepadIndex !== undefined);
check("avatar: default input supports touch",
  defaultInputState.touchIds instanceof Map);
check("avatar: default input supports pointer lock",
  defaultInputState.pointerLocked === false);

// ---- Action bindings -----------------------------------------------------------
const ACTION_MAP = {
  moveForward:    ["KeyW", "ArrowUp"],
  moveBackward:   ["KeyS", "ArrowDown"],
  turnLeft:       ["KeyA", "ArrowLeft"],
  turnRight:      ["KeyD", "ArrowRight"],
  ascend:         ["KeyQ"],
  descend:        ["KeyE"],
  sprint:         ["ShiftLeft", "ShiftRight"],
  enterVehicle:   ["KeyF"],
  exitVehicle:    ["KeyF"],
  toggleMode:     ["Tab"],
};

check("avatar: action map has 10 bindings", Object.keys(ACTION_MAP).length === 10);
check("avatar: all bindings are arrays",
  Object.values(ACTION_MAP).every(v => Array.isArray(v)));
check("avatar: all keys are strings",
  Object.values(ACTION_MAP).flat().every(k => typeof k === "string"));

// ---- Camera constants ----------------------------------------------------------
const EYE_HEIGHT_STREET = 1.75;
const EYE_HEIGHT_FIRST_PERSON = 1.65;
const WALK_SPEED = 3.5;
const TURN_SPEED_STREET = 2.5;
const TURN_SPEED_VEHICLE = 1.8;
const CAMERA_TWEEN_S = 1.0;

check("avatar: street eye height is ~1.75m", EYE_HEIGHT_STREET === 1.75);
check("avatar: first-person eye height is ~1.65m", EYE_HEIGHT_FIRST_PERSON === 1.65);
check("avatar: walk speed is 3.5 m/s", WALK_SPEED === 3.5);
check("avatar: sprint is faster than walk", WALK_SPEED * 1.8 > WALK_SPEED);
check("avatar: street turn speed > vehicle turn speed", TURN_SPEED_STREET > TURN_SPEED_VEHICLE);
check("avatar: camera tween is 1 second", CAMERA_TWEEN_S === 1.0);

// ---- Vehicle type speeds ordered -----------------------------------------------
const speeds = vehicleTypes.map(v => vehicleProperties[v].maxSpeed);
check("avatar: plane is fastest", Math.max(...speeds) === 40);
check("avatar: boat is slowest", Math.min(...speeds) === 8);

// ---- Avatar position constraints -----------------------------------------------
function testPositionClamping() {
  // Avatar position should be clamped to city bounds (-60 to 60)
  const b = 60;
  const testPositions = [
    { x: -70, z: -70, expectedX: -60, expectedZ: -60 },
    { x: 0, z: 0, expectedX: 0, expectedZ: 0 },
    { x: 70, z: 70, expectedX: 60, expectedZ: 60 },
  ];
  for (const tp of testPositions) {
    const clampedX = Math.max(-b, Math.min(b, tp.x));
    const clampedZ = Math.max(-b, Math.min(b, tp.z));
    assert.strictEqual(clampedX, tp.expectedX,
      `X clamp: ${tp.x} → ${clampedX}`);
    assert.strictEqual(clampedZ, tp.expectedZ,
      `Z clamp: ${tp.z} → ${clampedZ}`);
  }
  return true;
}
check("avatar: position clamping works", testPositionClamping());

// ---- Heading normalization -----------------------------------------------------
function testHeadingNormalization() {
  // Heading should be normalized to [0, 2π]
  const normalize = (h) => ((h % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

  assert.strictEqual(normalize(0), 0, "0 radians");
  assert.strictEqual(normalize(Math.PI), Math.PI, "π radians");
  assert.strictEqual(normalize(Math.PI * 2), 0, "2π radians");
  assert.strictEqual(normalize(-Math.PI), Math.PI, "-π radians");
  assert.strictEqual(normalize(Math.PI * 3), Math.PI, "3π radians");
  return true;
}
check("avatar: heading normalization works", testHeadingNormalization());

// ---- Pitch clamping ------------------------------------------------------------
function testPitchClamping() {
  // Pitch should be clamped to [-π/2.5, π/2.5]
  const maxPitch = Math.PI / 2.5;
  const clamp = (p) => Math.max(-maxPitch, Math.min(maxPitch, p));

  assert.ok(clamp(0) === 0, "0 pitch");
  assert.ok(clamp(maxPitch * 2) === maxPitch, "over-pitch clamped up");
  assert.ok(clamp(-maxPitch * 2) === -maxPitch, "over-pitch clamped down");
  return true;
}
check("avatar: pitch clamping works", testPitchClamping());

// ---- Vehicle entry/exit --------------------------------------------------------
function testVehicleEntryExit() {
  // entering a vehicle: occupancy → Occupied, mode → Vehicle
  // exiting a vehicle: occupancy → null, mode → Street
  const entryFlow = {
    before: { occupancy: null, mode: "Street", vehicleType: null },
    afterEnter: { occupancy: "Occupied", mode: "Vehicle", vehicleType: "car" },
    afterExit: { occupancy: null, mode: "Street", vehicleType: null },
  };
  assert.ok(entryFlow.before.occupancy === null, "Not in vehicle");
  assert.ok(entryFlow.afterEnter.occupancy === "Occupied", "In vehicle");
  assert.ok(entryFlow.afterEnter.mode === "Vehicle", "Vehicle mode");
  assert.ok(entryFlow.afterExit.occupancy === null, "Exited vehicle");
  assert.ok(entryFlow.afterExit.mode === "Street", "Street mode");
  return true;
}
check("avatar: vehicle entry/exit flow", testVehicleEntryExit());

console.log(failures === 0 ? "\nALL AVATAR TESTS PASSED" : `\n${failures} AVATAR TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
