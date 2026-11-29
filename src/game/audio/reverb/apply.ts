// GAME-AUDIO-REVERB-R002 — Apply reverb to a sound source

import { getAudioContext } from '../init.js';
import { getReverbType } from './define.js';

/** Reverb effect instance. */
export interface ReverbEffect {
  convolver: ConvolverNode;
  wetGain: GainNode;
  dryGain: GainNode;
  active: boolean;
}

/** Active reverb effects. */
export const activeReverbs = new Map<string, ReverbEffect>();

/**
 * Apply reverb to an audio node.
 * Creates a convolver-based reverb chain.
 * @param audioNode — the audio node to apply reverb to
 * @param sourceId — the source identifier for tracking
 * @param reverbName — the reverb type name
 * @returns success or error
 */
export function applyReverb(
  audioNode: AudioNode,
  sourceId: string,
  reverbName: string,
): { ok: true } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const reverbType = getReverbType(reverbName);
  if (!reverbType) {
    return { ok: false, error: `Unknown reverb type: ${reverbName}` };
  }

  // Create reverb chain
  const convolver = ctx.createConvolver();
  const wetGain = ctx.createGain();
  const dryGain = ctx.createGain();

  wetGain.gain.value = reverbType.wet;
  dryGain.gain.value = reverbType.dry;

  // Generate impulse response for reverb type
  try {
    const impulseResponse = generateImpulseResponse(reverbType, ctx);
    convolver.buffer = impulseResponse;
  } catch {
    return { ok: false, error: 'Failed to generate impulse response' };
  }

  // Connect: audioNode → convolver → wetGain → destination
  //        audioNode → dryGain → destination
  try {
    audioNode.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(ctx.destination);

    audioNode.connect(dryGain);
    dryGain.connect(ctx.destination);
  } catch {
    return { ok: false, error: 'Failed to connect reverb chain' };
  }

  activeReverbs.set(sourceId, {
    convolver,
    wetGain,
    dryGain,
    active: true,
  });

  return { ok: true };
}

/**
 * Remove reverb from a source.
 * @param sourceId — the source identifier
 */
export function removeReverb(sourceId: string): void {
  const effect = activeReverbs.get(sourceId);
  if (effect) {
    effect.convolver.disconnect();
    effect.wetGain.disconnect();
    effect.dryGain.disconnect();
    activeReverbs.delete(sourceId);
  }
}

/**
 * Generate a simple impulse response for a reverb type.
 * @param typeDef — the reverb type definition
 * @param ctx — the audio context
 * @returns an AudioBuffer with impulse response
 */
function generateImpulseResponse(
  typeDef: { decayTime: number; ctx?: AudioContext },
  ctx: AudioContext,
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * Math.max(typeDef.decayTime, 0.1);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      // Simple exponential decay
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, typeDef.decayTime);
    }
  }

  return buffer;
}
