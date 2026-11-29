// GAME-SETTINGS-VIDEO-R008 — Load video settings from player preferences

import type { StorageBackend } from './save.js';
import { getStorage } from './save.js';
import { setQuality } from './quality.js';
import { setResolution, setScaling } from './resolution.js';
import { setFullscreen } from './fullscreen.js';
import { setRenderDistance } from './distance.js';
import { setShadowMode } from './shadows.js';
import { setAaMode } from './aa.js';
import type { VideoSettingsSnapshot } from './save.js';

/**
 * Load previously-saved video settings from storage and apply them.
 * Returns the loaded snapshot, or null if nothing was stored.
 */
export function loadVideoSettings(): VideoSettingsSnapshot | null {
  const raw = storage?.getItem('game-video-settings');
  if (!raw) return null;

  let parsed: VideoSettingsSnapshot;
  try {
    parsed = JSON.parse(raw) as VideoSettingsSnapshot;
  } catch {
    return null;
  }

  // Apply each setting
  setQuality(parsed.quality.preset);
  setResolution(parsed.resolution.width, parsed.resolution.height);
  setScaling(parsed.scaling);
  setFullscreen(parsed.fullscreen);
  setRenderDistance(parsed.renderDistance);
  setShadowMode(parsed.shadows);
  setAaMode(parsed.antiAlias);

  return parsed;
}
