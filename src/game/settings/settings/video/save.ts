// GAME-SETTINGS-VIDEO-R007 — Save video settings to player preferences

import type { QualitySettings } from './quality.js';
import type { Resolution } from './resolution.js';
import { getQuality } from './quality.js';
import { getResolution, getScaling } from './resolution.js';
import { isFullscreen } from './fullscreen.js';
import { getRenderDistance } from './distance.js';
import { getShadowMode, ShadowMode } from './shadows.js';
import { getAaMode, AntiAliasMode } from './aa.js';

/** Serializable snapshot of all video settings. */
export interface VideoSettingsSnapshot {
  quality: QualitySettings;
  resolution: Resolution;
  scaling: number;
  fullscreen: boolean;
  renderDistance: number;
  shadows: ShadowMode;
  antiAlias: AntiAliasMode;
}

/** Persistence storage interface — backed by localStorage in the browser. */
export interface StorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Default browser-compatible storage using localStorage. */
function createLocalStorage(): StorageBackend | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return {
      getItem(key: string): string | null {
        return localStorage.getItem(key);
      },
      setItem(key: string, value: string): void {
        localStorage.setItem(key, value);
      },
    };
  } catch {
    return null;
  }
}

export let storage: StorageBackend | null = createLocalStorage();

/** Inject an alternative storage backend (useful for testing). */
export function setStorage(backend: StorageBackend): void {
  storage = backend;
}

/** Save all video settings to persistent storage. */
export function saveVideoSettings(): VideoSettingsSnapshot {
  const snapshot: VideoSettingsSnapshot = {
    quality: getQuality(),
    resolution: getResolution(),
    scaling: getScaling(),
    fullscreen: isFullscreen(),
    renderDistance: getRenderDistance(),
    shadows: getShadowMode(),
    antiAlias: getAaMode(),
  };

  if (storage) {
    storage.setItem('game-video-settings', JSON.stringify(snapshot));
  }

  return snapshot;
}
