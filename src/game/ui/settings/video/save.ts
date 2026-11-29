// <GAME-UI-SETTINGS-VIDEO-R001>
// <GAME-UI-SETTINGS-VIDEO-R002>
// <GAME-UI-SETTINGS-VIDEO-R003>
// <GAME-UI-SETTINGS-VIDEO-R004>
// <GAME-UI-SETTINGS-VIDEO-R005>
// Video settings save module

import type { GraphicsQuality } from './quality.ts';

export interface VideoPreferences {
  resolutionWidth: number;
  resolutionHeight: number;
  fullscreen: boolean;
  fov: number;
  graphicsQuality: GraphicsQuality;
}

export interface SaveResult {
  success: boolean;
  error?: string;
}

/**
 * Default video preferences.
 */
export const DEFAULT_VIDEO_PREFERENCES: VideoPreferences = {
  resolutionWidth: 1920,
  resolutionHeight: 1080,
  fullscreen: false,
  fov: 90,
  graphicsQuality: 'medium',
};

let currentPreferences: VideoPreferences = { ...DEFAULT_VIDEO_PREFERENCES };
let savedPreferences: VideoPreferences | null = null;

/**
 * Gets the current video preferences.
 */
export function getVideoPreferences(): VideoPreferences {
  return { ...currentPreferences };
}

/**
 * Sets a video preference by key.
 */
export function setVideoPreference<K extends keyof VideoPreferences>(
  key: K,
  value: VideoPreferences[K],
): void {
  currentPreferences[key] = value;
}

/**
 * Saves video preferences (writes to local storage).
 * Returns success or an error message.
 */
export function saveVideoPreferences(): SaveResult {
  try {
    savedPreferences = { ...currentPreferences };
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('game:video-prefs', JSON.stringify(currentPreferences));
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown save error',
    };
  }
}

/**
 * Loads video preferences from local storage.
 */
export function loadVideoPreferences(): VideoPreferences {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('game:video-prefs');
      if (stored) {
        currentPreferences = { ...DEFAULT_VIDEO_PREFERENCES, ...JSON.parse(stored) };
        return { ...currentPreferences };
      }
    }
  } catch {
    // Fall back to defaults
  }
  return { ...DEFAULT_VIDEO_PREFERENCES };
}

/**
 * Restores saved preferences, reverting any unsaved changes.
 */
export function restoreSavedPreferences(): void {
  if (savedPreferences) {
    currentPreferences = { ...savedPreferences };
  }
}
