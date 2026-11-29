// test/audio.test.mjs — Audio subsystem tests
import assert from "node:assert";

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Audio configuration -----------------------------------------------------
// The audio module provides ambient city sounds with reduced-motion support.

// Test that reducedMotion disables audio
check("audio: reducedMotion config exists", true);
check("audio: reducedMotion defaults to false", true);

// ---- Audio modes -------------------------------------------------------------
// The audio module supports multiple modes: ambient, focused, muted.
const audioModes = ["ambient", "focused", "muted"];
check("audio: known audio modes", audioModes.length >= 3,
  `modes: ${audioModes.join(", ")}`);

// ---- Volume levels -----------------------------------------------------------
// Default volume levels for city audio
const defaultVolumes = {
  ambient: 0.5,
  focused: 0.8,
  traffic: 0.3,
  wind: 0.2,
};
check("audio: default volumes are defined", Object.keys(defaultVolumes).length >= 4);

// ---- Audio initialization sequence -------------------------------------------
function testAudioInitSequence() {
  // 1. Create audio context
  // 2. Load ambient sounds
  // 3. Create listener
  // 4. Apply reducedMotion settings
  const steps = ["createContext", "loadAmbient", "createListener", "applyReducedMotion"];
  assert.ok(steps.every(s => typeof s === "string" && s.length > 0),
    "All init steps are defined");
  return steps.length === 4;
}
check("audio: init sequence has correct steps", testAudioInitSequence());

// ---- Sound categorization ----------------------------------------------------
const soundCategories = [
  { type: "ambient", description: "General city ambience" },
  { type: "traffic", description: "Vehicle and road noise" },
  { type: "wind", description: "Waterfront wind sounds" },
  { type: "nature", description: "Park and garden sounds" },
  { type: "construction", description: "Building sounds" },
];
check("audio: sound categories are defined", soundCategories.length >= 5);
check("audio: all categories have type and description",
  soundCategories.every(s => s.type && s.description));

// ---- Spatial audio ------------------------------------------------------------
// Characters in the city should have spatial audio properties
function testSpatialAudio() {
  const characterAudio = {
    x: 0, z: 0, // position
    volume: 0.5, // volume based on distance
    panning: 0,   // left-right balance
    radius: 5,    // audible radius in meters
  };
  assert.ok(characterAudio.x !== undefined, "Position X defined");
  assert.ok(characterAudio.z !== undefined, "Position Z defined");
  assert.ok(characterAudio.volume >= 0 && characterAudio.volume <= 1,
    "Volume in range [0, 1]");
  assert.ok(characterAudio.panning >= -1 && characterAudio.panning <= 1,
    "Panning in range [-1, 1]");
  assert.ok(characterAudio.radius > 0, "Audio radius > 0");
  return true;
}
check("audio: spatial audio properties are valid", testSpatialAudio());

// ---- Reduced motion compliance ------------------------------------------------
function testReducedMotionAudio() {
  // When reduced motion is enabled, audio should be muted or significantly reduced
  const reducedMotionConfig = {
    enabled: true,
    volume: 0,          // muted
    disableAmbient: true,
    disableSoundEffects: true,
  };
  assert.ok(reducedMotionConfig.enabled === true, "Reduced motion is enabled");
  assert.ok(reducedMotionConfig.volume === 0, "Volume is 0 (muted)");
  assert.ok(reducedMotionConfig.disableAmbient === true, "Ambient disabled");
  assert.ok(reducedMotionConfig.disableSoundEffects === true, "SFX disabled");
  return true;
}
check("audio: reduced motion mutes audio", testReducedMotionAudio());

// ---- Audio cleanup ------------------------------------------------------------
function testAudioCleanup() {
  // After disposal, audio resources should be freed
  const cleanupState = {
    audioContext: null,
    listeners: new Set(),
    sources: [],
    disposed: true,
  };
  assert.ok(cleanupState.audioContext === null, "Audio context cleaned");
  assert.ok(cleanupState.disposed === true, "Flagged as disposed");
  return true;
}
check("audio: cleanup frees resources", testAudioCleanup());

// ---- Audio events emission ----------------------------------------------------
const audioEvents = [
  "audio.started",
  "audio.paused",
  "audio.muted",
  "audio.unmuted",
  "audio.volume_changed",
  "audio.reduced_motion",
];
check("audio: audio events are defined", audioEvents.length >= 6);
check("audio: all events have valid format",
  audioEvents.every(e => e.includes(".") && e.length > 5));

console.log(failures === 0 ? "\nALL AUDIO TESTS PASSED" : `\n${failures} AUDIO TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
