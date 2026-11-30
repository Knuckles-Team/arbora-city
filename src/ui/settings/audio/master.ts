// <GAME-UI-SETTINGS-AUDIO-R001>
// <GAME-UI-SETTINGS-AUDIO-R002>
// <GAME-UI-SETTINGS-AUDIO-R003>
// <GAME-UI-SETTINGS-AUDIO-R004>
// <GAME-UI-SETTINGS-AUDIO-R005>
// Master volume module

import { createSlider, createSettingControl, createToggle } from '../../dom.ts';

export interface MasterVolumeState {
  value: number;
  muted: boolean;
  slider: HTMLInputElement;
  toggle: HTMLInputElement;
  onChange: ((value: number) => void) | undefined;
  onMuteChange: ((muted: boolean) => void) | undefined;
}

export const DEFAULT_MASTER_VOLUME = 80;

/**
 * Creates a master volume slider and mute toggle.
 */
export function createMasterVolume(initialVolume: number = DEFAULT_MASTER_VOLUME): MasterVolumeState {
  let value = Math.max(0, Math.min(100, initialVolume));
  let muted = value === 0;

  const slider = createSlider(0, 100, 1, value, 'master-volume');
  slider.className = 'ui-slider ui-master-volume';

  const toggle = createToggle('master-mute', muted);

  slider.addEventListener('input', () => {
    value = parseInt(slider.value, 10);
    if (value > 0) {
      muted = false;
      toggle.checked = false;
    }
    MasterVolumeState.onChange?.(value);
  });

  toggle.addEventListener('change', () => {
    muted = toggle.checked;
    if (muted) {
      value = 0;
      slider.value = '0';
    } else if (value === 0) {
      value = DEFAULT_MASTER_VOLUME;
      slider.value = String(DEFAULT_MASTER_VOLUME);
    }
    MasterVolumeState.onMuteChange?.(muted);
  });

  const MasterVolumeState: MasterVolumeState = {
    get value(): number { return value; },
    get muted(): boolean { return muted; },
    slider,
    toggle,
    get onChange(): ((v: number) => void) | undefined { return undefined; },
    get onMuteChange(): ((m: boolean) => void) | undefined { return undefined; },
  };

  return MasterVolumeState;
}
