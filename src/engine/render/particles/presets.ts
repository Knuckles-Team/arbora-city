// CITY-KIT-R015, CITY-KIT-R025 — the catalog effects as particle presets of CITY-RENDER-R009
// spec: CITY-KIT-R015
import { defineParticleType, type ParticleTypeDef } from './define.js';
import type { ParticleSystem, Vec3 } from './system.js';

/** One catalog effect: a particle type, when it emits, and the caps its play must stay within. */
export interface EffectPreset {
  id: string;
  /** The type's options, as `defineParticleType` takes them (without the id). */
  type: Parameters<typeof defineParticleType>[0];
  /** `count` particles every `everyFrames` frames, for the frames below `untilFrame`. */
  emit: { count: number; everyFrames: number; untilFrame: number };
  /** Caps: live particles at the peak, and batches (one instanced draw each; a preset is one type). */
  maxParticles: number;
  maxBatches: 1;
  /** Frames from the first emission to the last particle's death at 60 fps. */
  durationFrames: number;
}

const rgba = (r: number, g: number, b: number, a: number) => ({ r, g, b, a });

export const EFFECT_PRESETS: readonly EffectPreset[] = [
  {
    id: 'vfx.rain-splash',
    type: { lifetime: 0.4, startSize: 0.06, endSize: 0.16, gravity: -1.5, drag: 1.5, startColor: rgba(0.7, 0.82, 1, 0.8), endColor: rgba(0.7, 0.82, 1, 0), velocityRange: { min: 0.4, max: 1.4 }, behavior: 2, onCollide: 'die' },
    emit: { count: 6, everyFrames: 1, untilFrame: 20 },
    maxParticles: 300,
    maxBatches: 1,
    durationFrames: 46,
  },
  {
    id: 'vfx.smoke-column',
    type: { lifetime: 3, startSize: 0.5, endSize: 2.2, gravity: -0.6, drag: 0.4, startColor: rgba(0.42, 0.42, 0.44, 0.6), endColor: rgba(0.62, 0.62, 0.64, 0), velocityRange: { min: 0.4, max: 1 }, behavior: 0 },
    emit: { count: 2, everyFrames: 6, untilFrame: 180 },
    maxParticles: 120,
    maxBatches: 1,
    durationFrames: 366,
  },
  {
    id: 'vfx.spark-burst',
    type: { lifetime: 0.7, startSize: 0.12, endSize: 0.02, gravity: 9, startColor: rgba(1, 0.8, 0.4, 1), endColor: rgba(1, 0.4, 0.1, 1), velocityRange: { min: 2, max: 7 }, blending: 'additive', behavior: 2, onCollide: 'bounce' },
    emit: { count: 120, everyFrames: 1, untilFrame: 1 },
    maxParticles: 400,
    maxBatches: 1,
    durationFrames: 45,
  },
];

/** Define every preset's particle type. Safe to call again; a definition replaces the same id. */
export function defineEffectPresets(): ParticleTypeDef[] {
  return EFFECT_PRESETS.map((p) => defineParticleType({ ...p.type, id: p.id }));
}

/** The preset of an id, or a refusal. */
export function effectPreset(id: string): EffectPreset {
  const preset = EFFECT_PRESETS.find((p) => p.id === id);
  if (!preset) throw new Error(`EFFECT_UNKNOWN: ${id}`);
  return preset;
}

/** How many particles the preset emits on `frame` (0 based). */
export function emissionAt(preset: EffectPreset, frame: number): number {
  const { count, everyFrames, untilFrame } = preset.emit;
  return frame >= 0 && frame < untilFrame && frame % everyFrames === 0 ? count : 0;
}

/**
 * Play a preset at `origin` for `frames` frames of 1/60 s through the one particle system.
 * `onFrame` sees the system after each update; the call returns the peak live count of the preset's type.
 */
export function playEffect(system: ParticleSystem, id: string, origin: Vec3, frames: number, onFrame?: (frame: number) => void): number {
  const preset = effectPreset(id);
  let peak = 0;
  for (let f = 0; f < frames; f++) {
    const n = emissionAt(preset, f);
    if (n > 0) system.spawnParticles(id, origin, n);
    system.updateParticles(1 / 60);
    peak = Math.max(peak, system.stores().find((s) => s.def.id === id)?.count ?? 0);
    onFrame?.(f);
  }
  return peak;
}
