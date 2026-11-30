// <GAME-UI-SETTINGS-VIDEO-R001>
// <GAME-UI-SETTINGS-VIDEO-R002>
// <GAME-UI-SETTINGS-VIDEO-R003>
// <GAME-UI-SETTINGS-VIDEO-R004>
// <GAME-UI-SETTINGS-VIDEO-R005>
// Field of view adjustment module

import { createSlider, createSettingControl } from '../../dom.ts';

export interface FovState {
  value: number;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  onChange: ((value: number) => void) | undefined;
}

export const DEFAULT_FOV = 90;
export const MIN_FOV = 60;
export const MAX_FOV = 120;
export const FOV_STEP = 1;

/**
 * Manages field of view slider state.
 */
export function createFovSlider(initialValue: number = DEFAULT_FOV): FovState {
  let value = Math.max(MIN_FOV, Math.min(MAX_FOV, initialValue));

  const slider = createSlider(MIN_FOV, MAX_FOV, FOV_STEP, value, 'fov');
  slider.className = 'ui-slider ui-fov-slider';

  return {
    get value(): number { return value; },
    get min(): number { return MIN_FOV; },
    get max(): number { return MAX_FOV; },
    get step(): number { return FOV_STEP; },
    get defaultValue(): number { return DEFAULT_FOV; },
    get onChange(): (() => (v: number) => void) | undefined { return undefined; },
  };
}
