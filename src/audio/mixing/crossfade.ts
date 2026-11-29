// GAME-AUDIO-MIXING-R005 — Crossfade between audio channels

import { getAudioContext } from '../init.js';
import { MixChannel, getChannel } from './mix.js';

/**
 * Crossfade from one channel to another over a specified duration.
 * Fades out the source channel while fading in the destination channel.
 * @param fromId — source channel ID (fading out)
 * @param toId — destination channel ID (fading in)
 * @param duration — crossfade duration in seconds
 * @returns success or error
 */
export function crossfade(
  fromId: string,
  toId: string,
  duration: number,
): { ok: true } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const fromChannel = getChannel(fromId);
  const toChannel = getChannel(toId);

  if (!fromChannel) {
    return { ok: false, error: `Source channel not found: ${fromId}` };
  }
  if (!toChannel) {
    return { ok: false, error: `Destination channel not found: ${toId}` };
  }

  const currentTime = ctx.currentTime;

  // Fade out source
  fromChannel.gainNode.gain.setValueAtTime(
    fromChannel.volume,
    currentTime,
  );
  fromChannel.gainNode.gain.linearRampToValueAtTime(
    0,
    currentTime + duration,
  );

  // Fade in destination
  toChannel.gainNode.gain.setValueAtTime(
    0,
    currentTime,
  );
  toChannel.gainNode.gain.linearRampToValueAtTime(
    toChannel.volume,
    currentTime + duration,
  );

  return { ok: true };
}

/**
 * Crossfade between two channels with a midpoint where both are at -3dB.
 * Uses equal-power crossfading for smoother transitions.
 * @param fromId — source channel
 * @param toId — destination channel
 * @param duration — crossfade duration
 * @returns success or error
 */
export function equalPowerCrossfade(
  fromId: string,
  toId: string,
  duration: number,
): { ok: true } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const fromChannel = getChannel(fromId);
  const toChannel = getChannel(toId);

  if (!fromChannel || !toChannel) {
    return { ok: false, error: 'Channel not found' };
  }

  const currentTime = ctx.currentTime;
  const steps = 50;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Equal power crossfade
    const fromGain = Math.cos(t * Math.PI / 2);
    const toGain = Math.sin(t * Math.PI / 2);

    ctx.currentTime; // reference
    const scheduleTime = currentTime + (duration * t);

    fromChannel.gainNode.gain.setValueAtTime(
      fromChannel.volume * fromGain * fromGain,
      scheduleTime,
    );
    toChannel.gainNode.gain.setValueAtTime(
      toChannel.volume * toGain * toGain,
      scheduleTime,
    );
  }

  return { ok: true };
}
