// GAME-AUDIO-MIXING-R003 — Audio ducking

import { getAudioContext } from '../init.js';
import { MixChannel, getChannel } from './mix.js';

/** Ducking configuration. */
export interface DuckConfig {
  duckTarget: string;        // channel to duck
  triggerChannel: string;    // channel that triggers ducking
  duckAmount: number;        // volume reduction (0.0 = full duck, 0.0 to 1.0 = partial)
  releaseTime: number;       // seconds to restore volume after trigger ends
}

const duckConfigs: DuckConfig[] = [];

/**
 * Duck a low-priority channel when a high-priority channel plays.
 * Creates a ducking configuration that reduces the target channel's volume
 * when the trigger channel is active.
 * @param config — ducking configuration
 */
export function duckAudio(config: DuckConfig): void {
  duckConfigs.push(config);
}

/**
 * Apply ducking when a trigger channel starts playing.
 * Reduces the target channel's volume by the duck amount.
 * @param triggerId — the channel that started playing
 */
export function startDuck(triggerId: string): void {
  for (const config of duckConfigs) {
    if (config.triggerChannel === triggerId) {
      const target = getChannel(config.duckTarget);
      if (target) {
        const duckedVolume = target.volume * config.duckAmount;
        target.gainNode.gain.value = duckedVolume;
      }
    }
  }
}

/**
 * Release ducking when a trigger channel stops.
 * Restores the target channel's volume over the release time.
 * @param triggerId — the channel that stopped playing
 */
export function releaseDuck(triggerId: string): void {
  for (const config of duckConfigs) {
    if (config.triggerChannel === triggerId) {
      const ctx = getAudioContext();
      const target = getChannel(config.duckTarget);
      if (target && ctx) {
        // Restore to original volume over the release time
        target.gainNode.gain.setValueAtTime(
          target.gainNode.gain.value,
          ctx.currentTime,
        );
        target.gainNode.gain.linearRampToValueAtTime(
          target.volume,
          ctx.currentTime + config.releaseTime,
        );
      }
    }
  }
}

/**
 * Get all configured ducking relationships.
 */
export function getDuckConfigs(): DuckConfig[] {
  return [...duckConfigs];
}
