// spec: CITY-RENDER-R005.4
/**
 * @file reflections.test.ts
 * @description CITY-RENDER-R005.4: the reflection type is none or probe
 * and an unknown type is refused; quality sets the probe face size — 64 px
 * low, 128 px mid, 256 px high; a full bake takes six frames, one face
 * per frame; the probe rebakes when the sun moves more than 5 degrees or
 * the weather type changes, and at least every 60 game minutes; a 256 px
 * half-float probe uses 3 MB.
 */
import { describe, expect, it } from 'vitest';
import {
  ReflectionType,
  setReflectionType,
  updateProbe,
} from '../../../src/game/environment/reflections/reflections';
import {
  PROBE_FACE_PX,
  PROBE_FACES,
  REBAKE_MINUTES,
  SUN_REBAKE_DEG,
  createProbe,
  probeBytes,
  sunMovedDeg,
  type ProbeState,
  type ProbeSun,
} from '../../../src/engine/core/probe';

const SUN: ProbeSun = { azimuth: 180, elevation: 45 };

/** Bake the probe fully at the given sky, weather and minute. */
function bakedProbeAt(sun: ProbeSun, weather: string, minute: number): ProbeState {
  let probe = createProbe('high', sun, weather, minute);
  for (let frame = 0; frame < PROBE_FACES; frame++) {
    probe = updateProbe(sun, weather, probe, minute);
  }
  return probe;
}

describe('CITY-RENDER-R005.4 — reflections from one environment probe', () => {
  // spec: CITY-RENDER-R005.4
  it('Reflection type should set reflection type', () => {
    // The type accepts none or probe.
    expect(setReflectionType('probe')).toBe('probe');
    expect(setReflectionType('none')).toBe('none');
    // An unknown type is refused: the setting stands.
    expect(setReflectionType('screen-space')).toBeNull();
    expect(setReflectionType('cubemap')).toBeNull();
    expect(setReflectionType('mixed')).toBeNull();
    expect(ReflectionType.None).toBe('none');
    expect(ReflectionType.Probe).toBe('probe');
  });

  // spec: CITY-RENDER-R005.4
  it('quality sets the face size of the probe', () => {
    expect(PROBE_FACE_PX.low).toBe(64);
    expect(PROBE_FACE_PX.medium).toBe(128);
    expect(PROBE_FACE_PX.high).toBe(256);
  });

  // spec: CITY-RENDER-R005.4
  it('a full bake takes six frames, one face per frame', () => {
    expect(PROBE_FACES).toBe(6);
    let probe = createProbe('high', SUN, 'clear', 0);
    expect(probe.phase).toBe('baking');
    expect(probe.facesDone).toBe(0);
    for (let frame = 1; frame <= PROBE_FACES; frame++) {
      probe = updateProbe(SUN, 'clear', probe, 0);
      expect(probe.facesDone).toBe(frame);
      expect(probe.phase).toBe(frame === PROBE_FACES ? 'baked' : 'baking');
    }
  });

  // spec: CITY-RENDER-R005.4
  it('a 256 px half-float probe uses 3 MB', () => {
    expect(probeBytes(256)).toBe(3 * 1024 * 1024);
    expect(probeBytes(64)).toBe(6 * 64 * 64 * 8);
    expect(probeBytes(128)).toBe(6 * 128 * 128 * 8);
  });

  // spec: CITY-RENDER-R005.4
  it('the sun moving more than 5 degrees rebakes the probe', () => {
    // The angle between two suns is what the row states.
    expect(sunMovedDeg({ azimuth: 180, elevation: 45 }, { azimuth: 180, elevation: 50 })).toBeCloseTo(5, 6);
    expect(SUN_REBAKE_DEG).toBe(5);
    // 4 degrees of sun: the bake holds.
    let probe = bakedProbeAt(SUN, 'clear', 0);
    probe = updateProbe({ azimuth: 180, elevation: 49 }, 'clear', probe, 10);
    expect(probe.phase).toBe('baked');
    // 6 degrees: the probe rebakes — one face of the new bake this frame.
    probe = updateProbe({ azimuth: 180, elevation: 51 }, 'clear', probe, 10);
    expect(probe.phase).toBe('baking');
    expect(probe.facesDone).toBe(1);
    expect(probe.sun).toEqual({ azimuth: 180, elevation: 51 });
  });

  // spec: CITY-RENDER-R005.4
  it('a weather change rebakes the probe', () => {
    let probe = bakedProbeAt(SUN, 'clear', 0);
    probe = updateProbe(SUN, 'rain', probe, 10);
    expect(probe.phase).toBe('baking');
    expect(probe.facesDone).toBe(1);
    expect(probe.weather).toBe('rain');
    // The new weather holds while the bake runs.
    probe = updateProbe(SUN, 'rain', probe, 10);
    expect(probe.facesDone).toBe(2);
  });

  // spec: CITY-RENDER-R005.4
  it('the probe rebakes at least every 60 game minutes', () => {
    expect(REBAKE_MINUTES).toBe(60);
    let probe = bakedProbeAt(SUN, 'clear', 0);
    probe = updateProbe(SUN, 'clear', probe, 59);
    expect(probe.phase).toBe('baked');
    probe = updateProbe(SUN, 'clear', probe, 60);
    expect(probe.phase).toBe('baking');
    expect(probe.facesDone).toBe(1);
    expect(probe.sinceMinute).toBe(60);
  });

  // spec: CITY-RENDER-R005.4
  it('the step is deterministic and holds no shared state', () => {
    const probe = bakedProbeAt(SUN, 'clear', 0);
    const before = JSON.stringify(probe);
    const first = updateProbe(SUN, 'clear', probe, 10);
    const second = updateProbe(SUN, 'clear', probe, 10);
    expect(JSON.stringify(probe)).toBe(before);
    expect(first).toEqual(second);
  });
});
