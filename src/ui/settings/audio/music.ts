// <GAME-UI-SETTINGS-AUDIO-R001>
// <GAME-UI-SETTINGS-AUDIO-R002>
// <GAME-UI-SETTINGS-AUDIO-R003>
// <GAME-UI-SETTINGS-AUDIO-R004>
// <GAME-UI-SETTINGS-AUDIO-R005>
// Music volume module

import { createSlider, createSettingControl } from '../../dom.ts';

export interface MusicVolumeState {
  value: number;
  slider: HTMLInputElement;
  onChange: ((value: number) => void) | undefined;
}

export const DEFAULT_MUSIC_VOLUME = 70;

/**
 * Creates a music volume slider.
 */
export function createMusicVolume(initialVolume: number = DEFAULT_MUSIC_VOLUME): MusicVolumeState {
  let value = Math.max(0, Math.min(100, initialVolume));

  const slider = createSlider(0, 100, 1, value, 'music-volume');
  slider.className = 'ui-slider ui-music-volume';

  const control = createSettingControl('Music Volume', slider);

  slider.addEventListener('input', () => {
    value = parseInt(slider.value, 10);
    if (MusicVolumeState.onChange) {
      MusicVolumeState.onChange(value);
    }
  });

  const MusicVolumeState: MusicVolumeState = {
    get value(): number { return value; },
    slider,
    get onChange(): ((v: number) => void) | undefined { return undefined; },
  };

  return MusicVolumeState;
}
