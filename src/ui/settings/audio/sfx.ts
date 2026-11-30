// <GAME-UI-SETTINGS-AUDIO-R001>
// <GAME-UI-SETTINGS-AUDIO-R002>
// <GAME-UI-SETTINGS-AUDIO-R003>
// <GAME-UI-SETTINGS-AUDIO-R004>
// <GAME-UI-SETTINGS-AUDIO-R005>
// SFX (sound effects) volume module

import { createSlider, createSettingControl } from '../../dom.ts';

export interface SfxVolumeState {
  value: number;
  slider: HTMLInputElement;
  onChange: ((value: number) => void) | undefined;
}

export const DEFAULT_SFX_VOLUME = 90;

/**
 * Creates a sound effects volume slider.
 */
export function createSfxVolume(initialVolume: number = DEFAULT_SFX_VOLUME): SfxVolumeState {
  let value = Math.max(0, Math.min(100, initialVolume));

  const slider = createSlider(0, 100, 1, value, 'sfx-volume');
  slider.className = 'ui-slider ui-sfx-volume';

  const control = createSettingControl('SFX Volume', slider);

  slider.addEventListener('input', () => {
    value = parseInt(slider.value, 10);
    if (SfxVolumeState.onChange) {
      SfxVolumeState.onChange(value);
    }
  });

  const SfxVolumeState: SfxVolumeState = {
    get value(): number { return value; },
    slider,
    get onChange(): ((v: number) => void) | undefined { return undefined; },
  };

  return SfxVolumeState;
}
