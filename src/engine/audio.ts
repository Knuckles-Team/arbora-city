// @ts-nocheck
/**
 * Spatial audio engine — synthesized Web Audio API sounds.
 *
 * All audio is generated at runtime (oscillators + buffers). No audio files
 * ship with the city (CITY-R004).  The engine starts on first user gesture
 * (browser autoplay policy) and exposes volume / mute controls for the UI.
 *
 * @see specs/audio/spec.md
 */

// ---- Types ----------------------------------------------------------------

export interface AudioHandle {
  ctx: AudioContext;
  dest: AudioDestinationNode;
  compressor: DynamicsCompressorNode;
  analyser: AnalyserNode;
}

export type AudioType =
  | "ambient"
  | "ping"
  | "chime"
  | "buzz"
  | "click"
  | "siren"
  | "engine"
  | "wind";

// ---- Constants -------------------------------------------------------------

const _MAX_SPATIAL_VOICES = 24;
const RANGE_CAP_M = 120;

// ---- Internal state --------------------------------------------------------

let handle: AudioHandle | null = null;
let muted = false;
let masterGain: GainNode | null = null;
let spatialBuses: Map<string, { gain: GainNode; pan: StereoPannerNode }> | null = null;
let engineNodes: Map<string, { node: OscillatorNode; gain: GainNode; pan: StereoPannerNode }> | null = null;

// ---- localStorage persistence ------------------------------------------------

const VOLUME_STORAGE_KEY = "arbora-city/audio-volumes";
const MUTE_STORAGE_KEY = "arbora-city/muted";

function defaultVolumes(): Record<string, number> {
  return {
    ambient: 0.15,
    ping: 0.25,
    chime: 0.3,
    buzz: 0.2,
    click: 0.35,
    siren: 0.4,
    engine: 0.35,
    wind: 0.1,
  };
}

function loadVolumes(): Record<string, number> {
  try {
    const raw = localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, number>;
      if (typeof parsed === "object" && parsed !== null) return parsed;
    }
  } catch {
    /* ignore corrupted storage */
  }
  return defaultVolumes();
}

function saveVolumes(vols: Record<string, number>): void {
  try {
    localStorage.setItem(VOLUME_STORAGE_KEY, JSON.stringify(vols));
  } catch {
    /* quota exceeded */
  }
}

const _volumes: Record<string, number> = loadVolumes();

// ---- Utility: oscillator helpers -------------------------------------------

function makeNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const len = Math.round(sampleRate * duration);
  const buf = ctx.createBuffer(1, len, sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

// ---- District ambient beds (time-of-day morphing) --------------------------

interface AmbientOscillator {
  osc: AudioBufferSourceNode;
  gain: GainNode;
  filter: BiquadFilterNode;
  targetFreq: number;
  depth: number;
}

interface DistrictBed {
  name: string;
  timeStart: number;  // seconds from midnight
  timeEnd: number;
  oscillators: AmbientOscillator[];
  fadeGain: GainNode;
}

const DISTRICT_BEDS: DistrictBed[] = [
  {
    name: "dawn-district",
    timeStart: 21600,  // 06:00
    timeEnd: 32400,    // 09:00
    oscillators: [
      { osc: null!, gain: null!, filter: null!, targetFreq: 120, depth: 0.04 },
      { osc: null!, gain: null!, filter: null!, targetFreq: 180, depth: 0.03 },
    ],
    fadeGain: null!,
  },
  {
    name: "daytime-district",
    timeStart: 32400,
    timeEnd: 68400,
    oscillators: [
      { osc: null!, gain: null!, filter: null!, targetFreq: 220, depth: 0.08 },
      { osc: null!, gain: null!, filter: null!, targetFreq: 330, depth: 0.06 },
      { osc: null!, gain: null!, filter: null!, targetFreq: 440, depth: 0.04 },
    ],
    fadeGain: null!,
  },
  {
    name: "evening-district",
    timeStart: 68400,
    timeEnd: 75600,
    oscillators: [
      { osc: null!, gain: null!, filter: null!, targetFreq: 150, depth: 0.05 },
      { osc: null!, gain: null!, filter: null!, targetFreq: 200, depth: 0.04 },
    ],
    fadeGain: null!,
  },
  {
    name: "night-district",
    timeStart: 75600,
    timeEnd: 86400,
    oscillators: [
      { osc: null!, gain: null!, filter: null!, targetFreq: 90, depth: 0.025 },
      { osc: null!, gain: null!, filter: null!, targetFreq: 135, depth: 0.02 },
    ],
    fadeGain: null!,
  },
];

let currentBed: DistrictBed | null = null;

function activateBed(bed: DistrictBed): void {
  if (!handle) return;
  const ctx = handle.ctx;

  // Fade out the previous bed
  if (currentBed) {
    try {
      currentBed.fadeGain.gain.setTargetAtTime(0, ctx.currentTime, 0.8);
      for (const o of currentBed.oscillators) {
        try {
          o.osc.stop(ctx.currentTime + 1.2);
        } catch {
          /* already stopped */
        }
      }
    } catch {
      /* audio context may have been closed */
    }
  }

  // Fade in the new bed
  bed.fadeGain.gain.cancelScheduledValues(ctx.currentTime);
  bed.fadeGain.gain.setValueAtTime(0, ctx.currentTime);
  bed.fadeGain.gain.setTargetAtTime(1, ctx.currentTime, 0.8);

  for (const o of bed.oscillators) {
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(ctx, 2);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = o.targetFreq;
    filter.Q.value = 2;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(filter).connect(gain).connect(bed.fadeGain);
    src.start();

    o.osc = src;
    o.gain = gain;
    o.filter = filter;
  }

  currentBed = bed;
}

function updateAmbientBed(clock: number): void {
  const effectiveClock = clock % 86400;

  for (const bed of DISTRICT_BEDS) {
    let active = false;
    if (bed.timeStart < bed.timeEnd) {
      active = effectiveClock >= bed.timeStart && effectiveClock < bed.timeEnd;
    } else {
      // Wraps around midnight
      active = effectiveClock >= bed.timeStart || effectiveClock < bed.timeEnd;
    }
    if (active) {
      if (currentBed !== bed) {
        activateBed(bed);
      }
      return;
    }
  }
}

// ---- Engine sound (speed-based, continuous) --------------------------------

export function startEngineSound(charId: string, speed: number): void {
  if (!handle) return;
  const ctx = handle.ctx;

  if (!engineNodes) {
    engineNodes = new Map();
  }
  if (engineNodes.has(charId)) return;

  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = 60 + speed * 40;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 200 + speed * 150;

  const gain = ctx.createGain();
  gain.gain.value = 0.04 * Math.min(1, speed / 5);

  const pan = ctx.createStereoPanner();

  osc.connect(filter).connect(gain).connect(pan).connect(masterGain!);
  osc.start();

  engineNodes.set(charId, { node: osc, gain, pan });
}

export function updateEngineSound(charId: string, speed: number): void {
  if (!engineNodes) return;
  const entry = engineNodes.get(charId);
  if (!entry) return;

  const ctx = handle!.ctx;
  entry.gain.gain.setTargetAtTime(0.04 * Math.min(1, speed / 5), ctx.currentTime, 0.1);
  entry.node.frequency.setTargetAtTime(60 + speed * 40, ctx.currentTime, 0.1);
}

export function stopEngineSound(charId: string): void {
  if (!engineNodes) return;
  const entry = engineNodes.get(charId);
  if (!entry) return;

  try {
    entry.node.stop();
  } catch {
    /* already stopped */
  }
  engineNodes.delete(charId);
}

// ---- Public API ------------------------------------------------------------

/**
 * Initialise the audio engine.
 *
 * Creates the Web Audio graph, sets up a master bus with compression and
 * analyser, and builds per-type spatial buses.  Must be called from a user
 * gesture handler (browser autoplay policy).
 *
 * @returns Promise resolving to the audio handle.
 *
 * @caption audio-init — Web Audio graph initialised; district ambient beds
 *   configured for day/night morphing. See accessibility captions.
 */
export async function init(): Promise<AudioHandle> {
  if (handle) return handle;

  const ctx = new AudioContext();

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -24;
  compressor.knee.value = 30;
  compressor.ratio.value = 12;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.25;

  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;

  const dest = ctx.destination as AudioDestinationNode;

  compressor.connect(analyser).connect(dest);

  masterGain = ctx.createGain();
  masterGain.gain.value = muted ? 0 : 1;

  spatialBuses = new Map();

  // Build a spatial bus for every audio type so each can be volume-controlled
  // independently while still passing through the master gain / compressor.
  const types: AudioType[] = [
    "ambient", "ping", "chime", "buzz",
    "click", "siren", "engine", "wind",
  ];
  for (const t of types) {
    const pan = ctx.createStereoPanner();
    const g = ctx.createGain();
    g.gain.value = _volumes[t] ?? 1;
    pan.connect(g).connect(compressor);
    spatialBuses.set(t, { gain: g, pan });
  }

  handle = { ctx, dest, compressor, analyser };

  return handle;
}

/**
 * Tick the audio engine each frame.  Handles ambient bed transitions.
 *
 * @param dt — real seconds since last tick.
 *
 * @caption audio-tick — Engine advanced by {dt} seconds; ambient district
 *   updated. See accessibility captions.
 */
export function tick(dt: number): void {
  if (!handle || !masterGain) return;
  if (muted) return;

  const clock = getClockForAudio();
  updateAmbientBed(clock);
}

/**
 * Set the volume for a given audio type.  Persists to localStorage.
 *
 * @param type — the audio type to adjust.
 * @param vol — 0 (silent) to 1 (full).
 *
 * @caption audio-volume — {type} volume set to {vol}x.
 */
export function setVolume(type: string, vol: number): void {
  _volumes[type] = Math.max(0, Math.min(1, vol));
  saveVolumes(_volumes);

  if (!spatialBuses) return;
  const bus = spatialBuses.get(type);
  if (!bus) return;

  const ctx = handle?.ctx;
  if (!ctx) return;

  bus.gain.gain.setTargetAtTime(vol, ctx.currentTime, 0.05);
}

/**
 * Play a siren sound for a given service type at a given urgency level.
 *
 * @param type — "fire" | "police" | "ambulance" | "alert".
 * @param level — 0 (quiet) to 1 (full wail).
 *
 * @caption audio-siren — {type} siren wailing at level {level}.
 */
export function playSiren(type: string, level: number): void {
  if (!handle || muted) return;

  const ctx = handle.ctx;
  const freq = type === "police"
    ? 660
    : type === "fire"
      ? 580
      : type === "ambulance"
        ? 740
        : 500;

  const rate = type === "police"
    ? 6
    : type === "fire"
      ? 3.5
      : type === "ambulance"
        ? 8
        : 4;

  const dur = 1.5 * (0.6 + level * 0.4);

  const osc = ctx.createOscillator();
  osc.type = "sine";

  const now = ctx.currentTime;
  osc.frequency.setValueAtTime(freq * 0.7, now);
  osc.frequency.linearRampToValueAtTime(freq * 1.3, now + dur / 2);
  osc.frequency.linearRampToValueAtTime(freq * 0.7, now + dur);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.3 * level, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  osc.connect(gain).connect(masterGain!).start(now);
  osc.stop(now + dur);
}

/**
 * Play a short notification tone.
 *
 * @param type — "ping" (tool-start), "chime" (success), "buzz" (failure), "click" (commit).
 *
 * @caption audio-tone — {type} notification tone played.
 */
export function playNotification(type: AudioType): void {
  if (!handle || muted) return;

  const ctx = handle.ctx;
  const bus = spatialBuses?.get(type);
  if (!bus) return;

  const now = ctx.currentTime;

  switch (type) {
    case "ping": {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.15);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.25, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(g).connect(bus.gain);
      osc.start(now);
      osc.stop(now + 0.16);
      break;
    }

    case "chime": {
      // ascending chime: C5 -> E5 -> G5
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;

        const g = ctx.createGain();
        const t = now + i * 0.1;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.3, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

        osc.connect(g).connect(bus.gain);
        osc.start(t);
        osc.stop(t + 0.32);
      });
      break;
    }

    case "buzz": {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.value = 110;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(g).connect(bus.gain);
      osc.start(now);
      osc.stop(now + 0.26);
      break;
    }

    case "click": {
      // bright click: high short blip
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(2400, now + 0.02);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.35, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(g).connect(bus.gain);
      osc.start(now);
      osc.stop(now + 0.06);
      break;
    }

    default:
      break;
  }
}

/**
 * Play a spatially-panned sound at a given offset from the listener.
 *
 * @param type — audio type.
 * @param dx — lateral offset in metres (positive = right).
 * @param dz — forward offset in metres (positive = in front).
 * @param vol — volume at source (0-1).
 * @param duration — duration in seconds (default 0.2).
 *
 * @caption audio-spatial — {type} sound at {dx}m right, {dz}m forward.
 */
export function playSpatial(
  type: AudioType,
  dx: number,
  dz: number,
  vol: number,
  duration: number = 0.2,
): void {
  if (!handle || muted) return;

  const ctx = handle.ctx;
  const bus = spatialBuses?.get(type);
  if (!bus) return;

  // Clamp to range cap
  const dist = Math.min(Math.hypot(dx, dz), RANGE_CAP_M);
  const panVal = Math.max(-1, Math.min(1, dx / (RANGE_CAP_M * 0.5)));
  const distVol = Math.max(0, 1 - dist / RANGE_CAP_M);

  bus.pan.pan.setValueAtTime(panVal, ctx.currentTime);

  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.value = 440 + Math.abs(dx) * 10;

  const g = ctx.createGain();
  g.gain.setValueAtTime(vol * distVol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(g).connect(bus.pan);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

/**
 * Check if audio is muted.
 *
 * @returns true if muted.
 */
export function isMuted(): boolean {
  return muted;
}

/**
 * Toggle mute state.  Persists across simulation restarts.
 *
 * @caption audio-mute-toggle — Mute switched {muted ? "on" : "off"}.
 */
export function toggleMute(): void {
  muted = !muted;
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
  } catch {
    /* storage unavailable */
  }
  if (masterGain && handle) {
    masterGain.gain.setTargetAtTime(muted ? 0 : 1, handle.ctx.currentTime, 0.05);
  }
}

/**
 * Restore mute state from localStorage on boot.
 */
export function restoreMute(): void {
  try {
    const stored = localStorage.getItem(MUTE_STORAGE_KEY);
    if (stored === "true") {
      muted = true;
    }
  } catch {
    /* */
  }
  if (muted && masterGain) {
    masterGain.gain.value = 0;
  }
}

// ---- Clock passthrough (set from sim loop) ---------------------------------

let _clockForAudio = 32400; // default: daytime

export function setClockForAudio(clock: number): void {
  _clockForAudio = clock;
}

function getClockForAudio(): number {
  return _clockForAudio;
}
