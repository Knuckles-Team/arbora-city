// <GAME-UI-SETTINGS-MENU-R004>
// Restore settings to default values

import { type Preferences } from './save.js';

export const DEFAULT_PREFERENCES: Preferences = {
  video: {
    resolution: '1920x1080',
    quality: 'medium',
    fullscreen: false,
    fov: 75,
  },
  audio: {
    master: 80,
    music: 70,
    sfx: 80,
  },
  input: {
    sensitivity: 50,
    deadzone: 15,
  },
};

/**
 * Restores all settings to their default values.
 */
export function restoreDefaults(): Preferences {
  return JSON.parse(JSON.stringify(DEFAULT_PREFERENCES)) as Preferences;
}
