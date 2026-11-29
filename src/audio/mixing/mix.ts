// GAME-AUDIO-MIXING-R001 — Audio channel mixing

import { getAudioContext, getMasterGain } from '../init.js';

/** Represents a mixable audio channel. */
export interface MixChannel {
  id: string;
  name: string;
  gainNode: GainNode;
  source: AudioNode;
  volume: number;
  muted: boolean;
}

const channels = new Map<string, MixChannel>();

/**
 * Mix multiple audio channels together into the master output.
 * Each channel is connected to a shared gain node, then to master.
 * @param channelIds — array of channel IDs to include in this mix pass
 * @returns success or error
 */
export function mixChannels(channelIds: string[]): { ok: true } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const master = getMasterGain();
  if (!master) {
    return { ok: false, error: 'Master gain not available' };
  }

  for (const id of channelIds) {
    const channel = channels.get(id);
    if (channel && !channel.muted) {
      channel.gainNode.connect(master);
    }
  }

  return { ok: true };
}

/**
 * Create a new mix channel.
 * @param id — unique channel identifier
 * @param name — display name
 * @param source — source AudioNode
 * @param initialVolume — initial volume (0.0 to 1.0)
 * @returns the created channel or error
 */
export function createChannel(
  id: string,
  name: string,
  source: AudioNode,
  initialVolume: number = 1.0,
): { ok: true; channel: MixChannel } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const existing = channels.get(id);
  if (existing) {
    return { ok: false, error: `Channel already exists: ${id}` };
  }

  const gainNode = ctx.createGain();
  gainNode.gain.value = Math.max(0, Math.min(initialVolume, 1));

  source.connect(gainNode);

  const channel: MixChannel = {
    id,
    name,
    gainNode,
    source,
    volume: initialVolume,
    muted: false,
  };

  channels.set(id, channel);
  return { ok: true, value: channel };
}

/**
 * Get a channel by ID.
 */
export function getChannel(id: string): MixChannel | undefined {
  return channels.get(id);
}

/**
 * Set the volume of a channel.
 * @param id — channel identifier
 * @param volume — 0.0 to 1.0
 */
export function setChannelVolume(id: string, volume: number): void {
  const channel = channels.get(id);
  if (channel) {
    channel.volume = Math.max(0, Math.min(volume, 1));
    channel.gainNode.gain.value = channel.volume;
  }
}

/**
 * Get all channels.
 */
export function getChannels(): MixChannel[] {
  return Array.from(channels.values());
}

/**
 * Remove a channel and disconnect its nodes.
 */
export function removeChannel(id: string): void {
  const channel = channels.get(id);
  if (channel) {
    try {
      channel.gainNode.disconnect();
    } catch {
      // Already disconnected
    }
    channels.delete(id);
  }
}
