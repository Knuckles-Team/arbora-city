// GAME-SETTINGS-AUDIO-R002 — Music channel volume setting

interface MusicState {
  volume: number; // 0.0 – 1.0
  onChange: ((volume: number) => void) | null;
}

const state: MusicState = {
  volume: 0.8,
  onChange: null,
};

/** Set the music channel volume. */
export function setMusicVolume(volume: number): number {
  state.volume = Math.max(0, Math.min(volume, 1));
  state.onChange?.(state.volume);
  return state.volume;
}

/** Get the current music volume. */
export function getMusicVolume(): number {
  return state.volume;
}

/** Register a callback fired when music volume changes. */
export function onMusicVolumeChange(callback: (volume: number) => void): void {
  state.onChange = callback;
}
