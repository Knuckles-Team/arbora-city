// <GAME-UI-SETTINGS-AUDIO-R001>
// <GAME-UI-SETTINGS-AUDIO-R002>
// <GAME-UI-SETTINGS-AUDIO-R003>
// <GAME-UI-SETTINGS-AUDIO-R004>
// <GAME-UI-SETTINGS-AUDIO-R005>
// Audio settings save module

export interface AudioPreferences {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
}

export interface SaveResult {
  success: boolean;
  error?: string;
}

/**
 * Default audio preferences.
 */
export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  masterVolume: 80,
  musicVolume: 70,
  sfxVolume: 90,
  muted: false,
};

let currentPreferences: AudioPreferences = { ...DEFAULT_AUDIO_PREFERENCES };
let savedPreferences: AudioPreferences | null = null;

/**
 * Gets the current audio preferences.
 */
export function getAudioPreferences(): AudioPreferences {
  return { ...currentPreferences };
}

/**
 * Sets an audio preference by key.
 */
export function setAudioPreference<K extends keyof AudioPreferences>(
  key: K,
  value: AudioPreferences[K],
): void {
  currentPreferences[key] = value;
}

/**
 * Saves audio preferences to local storage.
 */
export function saveAudioPreferences(): SaveResult {
  try {
    savedPreferences = { ...currentPreferences };
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('game:audio-prefs', JSON.stringify(currentPreferences));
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
 * Loads audio preferences from local storage.
 */
export function loadAudioPreferences(): AudioPreferences {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('game:audio-prefs');
      if (stored) {
        currentPreferences = { ...DEFAULT_AUDIO_PREFERENCES, ...JSON.parse(stored) };
        return { ...currentPreferences };
      }
    }
  } catch {
    // Fall back to defaults
  }
  return { ...DEFAULT_AUDIO_PREFERENCES };
}

/**
 * Restores saved preferences, reverting any unsaved changes.
 */
export function restoreSavedPreferences(): void {
  if (savedPreferences) {
    currentPreferences = { ...savedPreferences };
  }
}
