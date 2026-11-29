// GAME-AUDIO-ROUTING-R002 — Route a sound to the correct audio group

import { getAudioGroup } from './define.js';
import { getAudioContext } from '../init.js';

/** A routed audio source. */
export interface RoutedSource {
  /** The audio node. */
  node: AudioNode;
  /** The audio group. */
  group: string;
  /** The gain node for volume control. */
  gain: GainNode;
}

const routedSources = new Map<string, RoutedSource>();

/**
 * Route a sound to an audio group.
 * Connects the sound node to the group's gain bus.
 * @param sourceId — unique identifier for the source
 * @param audioNode — the audio node to route
 * @param groupName — the target group name
 * @returns success or error
 */
export function routeSound(
  sourceId: string,
  audioNode: AudioNode,
  groupName: string,
): { ok: true } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  const group = getAudioGroup(groupName);
  if (!group) {
    return { ok: false, error: `Unknown audio group: ${groupName}` };
  }

  // Create gain node for this source (controlled by group volume)
  const gain = ctx.createGain();
  gain.gain.value = group.volume;

  if (group.muted) {
    gain.gain.value = 0;
  }

  try {
    audioNode.connect(gain);
    gain.connect(ctx.destination);
  } catch {
    return { ok: false, error: 'Failed to connect audio route' };
  }

  routedSources.set(sourceId, {
    node: audioNode,
    group: groupName,
    gain,
  });

  return { ok: true };
}

/**
 * Get a routed source by ID.
 * @param sourceId — the source identifier
 * @returns the routed source or undefined
 */
export function getRoutedSource(sourceId: string): RoutedSource | undefined {
  return routedSources.get(sourceId);
}

/**
 * Remove a routed source.
 * @param sourceId — the source identifier
 */
export function removeRoutedSource(sourceId: string): void {
  const source = routedSources.get(sourceId);
  if (source) {
    source.gain.disconnect();
    routedSources.delete(sourceId);
  }
}

/**
 * Re-route an existing source to a new group.
 * @param sourceId — the source identifier
 * @param newGroupName — the new group name
 * @returns success or error
 */
export function reRoute(
  sourceId: string,
  newGroupName: string,
): { ok: true } | { ok: false; error: string } {
  const source = routedSources.get(sourceId);
  if (!source) {
    return { ok: false, error: `No routed source found: ${sourceId}` };
  }

  const group = getAudioGroup(newGroupName);
  if (!group) {
    return { ok: false, error: `Unknown audio group: ${newGroupName}` };
  }

  // Disconnect from old group and reconnect to new
  try {
    source.gain.disconnect();
    source.gain.gain.value = group.volume;
    if (group.muted) {
      source.gain.gain.value = 0;
    }

    const ctx = getAudioContext();
    if (ctx) {
      source.gain.connect(ctx.destination);
    }

    source.group = newGroupName;
  } catch {
    return { ok: false, error: 'Failed to re-route audio source' };
  }

  return { ok: true };
}
