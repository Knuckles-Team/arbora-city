// GAME-SETTINGS-AUDIO-R003 — SFX channel volume setting

interface SfxState {
  volume: number; // 0.0 – 1.0
  onChange: ((volume: number) => void) | null;
}

const state: SfxState = {
  volume: 1.0,
  onChange: null,
};

/** Set the SFX channel volume. */
export function setSfxVolume(volume: number): number {
  state.volume = Math.max(0, Math.min(volume, 1));
  state.onChange?.(state.volume);
  return state.volume;
}

/** Get the current SFX volume. */
export function getSfxVolume(): number {
  return state.volume;
}

/** Register a callback fired when SFX volume changes. */
export function onSfxVolumeChange(callback: (volume: number) => void): void {
  state.onChange = callback;
}
