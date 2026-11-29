// GAME-SETTINGS-AUDIO-R001 — Master volume setting

/** Internal master volume state. */
interface MasterState {
  volume: number; // 0.0 – 1.0
  onChange: ((volume: number) => void) | null;
}

const state: MasterState = {
  volume: 1.0,
  onChange: null,
};

/** Set the master volume. Returns the applied value. */
export function setMasterVolume(volume: number): number {
  state.volume = Math.max(0, Math.min(volume, 1));
  state.onChange?.(state.volume);
  return state.volume;
}

/** Get the current master volume. */
export function getMasterVolume(): number {
  return state.volume;
}

/** Register a callback fired when master volume changes. */
export function onMasterVolumeChange(callback: (volume: number) => void): void {
  state.onChange = callback;
}
