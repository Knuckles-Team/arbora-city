// <GAME-UI-SETTINGS-MENU-R005>
// Preview a settings change before applying

import { type Preferences } from './save.js';
import { DEFAULT_PREFERENCES } from './restore.js';

export interface PreviewResult {
  preview: Preferences;
  isValid: boolean;
  message?: string;
}

/**
 * Previews a settings change without applying it.
 */
export function previewSettings(updates: Partial<Preferences>): PreviewResult {
  const preview: Preferences = {
    video: { ...DEFAULT_PREFERENCES.video },
    audio: { ...DEFAULT_PREFERENCES.audio },
    input: { ...DEFAULT_PREFERENCES.input },
  };

  if (updates.video) {
    preview.video = { ...preview.video, ...updates.video };
  }
  if (updates.audio) {
    preview.audio = { ...preview.audio, ...updates.audio };
  }
  if (updates.input) {
    preview.input = { ...preview.input, ...updates.input };
  }

  return { preview, isValid: true };
}
