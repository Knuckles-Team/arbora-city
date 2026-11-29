// GAME-SETTINGS-VIDEO-R001 — Quality setting with preset levels

/** Graphics quality presets available in the game. */
export const QualityPreset = {
  Low: 'low',
  Medium: 'medium',
  High: 'high',
  Ultra: 'ultra',
  Custom: 'custom',
} as const;
export type QualityPreset = (typeof QualityPreset)[keyof typeof QualityPreset];

/** Quality settings applied per preset. */
export interface QualitySettings {
  preset: QualityPreset;
  textureQuality: 'low' | 'medium' | 'high' | 'ultra';
  shadowQuality: 'off' | 'low' | 'medium' | 'high';
  drawDistance: number; // number of tiles to render
  effectsQuality: 'off' | 'simple' | 'standard' | 'advanced';
}

/** Map from preset to concrete settings. */
const PRESETS: Record<QualityPreset, Omit<QualitySettings, 'preset'>> = {
  [QualityPreset.Low]: {
    textureQuality: 'low',
    shadowQuality: 'off',
    drawDistance: 20,
    effectsQuality: 'off',
  },
  [QualityPreset.Medium]: {
    textureQuality: 'medium',
    shadowQuality: 'low',
    drawDistance: 40,
    effectsQuality: 'simple',
  },
  [QualityPreset.High]: {
    textureQuality: 'high',
    shadowQuality: 'medium',
    drawDistance: 60,
    effectsQuality: 'standard',
  },
  [QualityPreset.Ultra]: {
    textureQuality: 'ultra',
    shadowQuality: 'high',
    drawDistance: 80,
    effectsQuality: 'advanced',
  },
  [QualityPreset.Custom]: {
    textureQuality: 'medium',
    shadowQuality: 'low',
    drawDistance: 40,
    effectsQuality: 'simple',
  },
};

/** Internal quality state. */
interface QualityState {
  current: QualitySettings;
  onChange: ((settings: QualitySettings) => void) | null;
}

const state: QualityState = {
  current: { preset: QualityPreset.Medium, ...PRESETS[QualityPreset.Medium] },
  onChange: null,
};

/**
 * Set the graphics quality preset.
 * Returns the applied settings or an error if the preset is invalid.
 */
export function setQuality(preset: QualityPreset): QualitySettings {
  const base = PRESETS[preset];
  if (!base) {
    throw new Error(`Unknown quality preset: ${preset}`);
  }
  state.current = { preset, ...base };
  state.onChange?.(state.current);
  return state.current;
}

/**
 * Override a single setting on top of the current preset.
 */
export function setQualityOverride<K extends keyof Omit<QualitySettings, 'preset'>>(key: K, value: QualitySettings[K]): void {
  state.current[key] = value;
  state.onChange?.(state.current);
}

/** Get the current quality settings. */
export function getQuality(): QualitySettings {
  return state.current;
}

/** Register a callback fired whenever quality changes. */
export function onQualityChange(callback: (settings: QualitySettings) => void): void {
  state.onChange = callback;
}
