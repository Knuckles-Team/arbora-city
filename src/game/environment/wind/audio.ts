// GAME-ENVIRONMENT-WIND-R003 — Wind audio effects

/**
 * Wind audio state.
 */
export interface WindAudioState {
  /** Volume of wind howling [0, 1]. */
  volume: number;
  /** Whether wind audio is playing. */
  playing: boolean;
  /** Current wind sound pitch (higher wind = higher pitch). */
  pitch: number;
}

/**
 * Create default wind audio state.
 */
export function createWindAudioState(): WindAudioState {
  return { volume: 0, playing: false, pitch: 1.0 };
}

/**
 * Update wind audio based on wind strength.
 */
export function updateWindAudio(
  state: WindAudioState,
  windStrength: number
): WindAudioState {
  // Volume proportional to wind strength
  state.volume = Math.min(1, windStrength / 5);

  // Pitch increases with wind
  state.pitch = 0.8 + (windStrength / 10) * 0.4;

  // Start/stop based on strength threshold
  state.playing = windStrength > 0.5;

  return state;
}

/**
 * Get the wind audio parameters for the audio engine.
 */
export function getWindAudioParams(state: WindAudioState): {
  volume: number;
  pitch: number;
  playing: boolean;
} {
  return { volume: state.volume, pitch: state.pitch, playing: state.playing };
}
