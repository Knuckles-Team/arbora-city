// GAME-SETTINGS-AUDIO-R004 — Voice chat volume setting

interface VoiceState {
  volume: number; // 0.0 – 1.0
  onChange: ((volume: number) => void) | null;
}

const state: VoiceState = {
  volume: 0.9,
  onChange: null,
};

/** Set the voice chat volume. */
export function setVoiceVolume(volume: number): number {
  state.volume = Math.max(0, Math.min(volume, 1));
  state.onChange?.(state.volume);
  return state.volume;
}

/** Get the current voice volume. */
export function getVoiceVolume(): number {
  return state.volume;
}

/** Register a callback fired when voice volume changes. */
export function onVoiceVolumeChange(callback: (volume: number) => void): void {
  state.onChange = callback;
}
