// CITY-NPC-R003.2
// Auditory detection: detect the player auditorily by an NPC

import type { Vec3 } from '../types.js';

import { dexp, dlog } from '../../../../engine/arch/detmath'
export interface SoundEvent {
  id: string;
  position: Vec3;
  volume: number;
  type: 'footstep' | 'shout' | 'explosion' | 'gunshot';
  decayRate: number;
}

export function detectPlayerAuditorily(
  npcPos: Vec3,
  sound: SoundEvent,
  hearingRadius: number,
  attenuation: number,
): boolean {
  const dx = sound.position.x - npcPos.x;
  const dz = sound.position.z - npcPos.z;
  const dist = Math.sqrt(dx * dx + dz * dz);
  const effectiveVolume = sound.volume * (attenuation > 0 ? dexp(dist * dlog(attenuation)) : 0);
  return effectiveVolume > 0.1 && dist <= hearingRadius;
}

export function findLoudestSound(
  npcPos: Vec3,
  sounds: SoundEvent[],
  hearingRadius: number,
  attenuation: number,
): SoundEvent | null {
  const audible = sounds.filter((s) => detectPlayerAuditorily(npcPos, s, hearingRadius, attenuation));
  if (audible.length === 0) return null;
  return audible.reduce((max, s) => (s.volume > (max?.volume ?? 0) ? s : max));
}
