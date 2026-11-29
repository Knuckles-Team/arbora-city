// <GAME-NETWORKING-VOICE-R008>

/**
 * Voice Activity Detection (VAD) — detects when a player is speaking
 * and only transmits audio during active speech periods.
 */
export interface VADConfig {
  /** Sensitivity threshold (0–1). Higher = more sensitive. */
  sensitivity: number;
  /** Minimum duration of silence before considered "not speaking" in ms. */
  silenceThresholdMs: number;
  /** Minimum duration of speech before considered "speaking" in ms. */
  speechThresholdMs: number;
}

export class VoiceActivityDetector {
  private speaking = false;
  private speakingSince = 0;
  private silentSince = 0;
  private config: VADConfig;
  private currentVolume = 0;
  private onSpeakingChange: (speaking: boolean) => void;

  constructor(
    config: Partial<VADConfig> = {},
    onSpeakingChange: (speaking: boolean) => void = () => {},
  ) {
    this.config = {
      sensitivity: config.sensitivity ?? 0.3,
      silenceThresholdMs: config.silenceThresholdMs ?? 500,
      speechThresholdMs: config.speechThresholdMs ?? 100,
    };
    this.onSpeakingChange = onSpeakingChange;
  }

  /**
   * Process a volume level (0–1) from the audio input.
   * Determines if the player is speaking.
   */
  processVolume(volume: number): boolean {
    this.currentVolume = volume;

    if (volume >= this.config.sensitivity) {
      if (!this.speaking) {
        // Start of speech
        if (this.speakingSince === 0) {
          this.speakingSince = performance.now();
        }

        const speechDuration = performance.now() - this.speakingSince;
        if (speechDuration >= this.config.speechThresholdMs && !this.speaking) {
          this.speaking = true;
          this.silentSince = 0;
          this.onSpeakingChange(true);
        }
      }
      this.speakingSince = performance.now();
    } else {
      this.speakingSince = 0;

      if (this.speaking) {
        if (this.silentSince === 0) {
          this.silentSince = performance.now();
        }

        const silenceDuration = performance.now() - this.silentSince;
        if (silenceDuration >= this.config.silenceThresholdMs) {
          this.speaking = false;
          this.onSpeakingChange(false);
        }
      }
    }

    return this.speaking;
  }

  /** Check if the player is currently speaking. */
  isSpeaking(): boolean {
    return this.speaking;
  }

  /** Get the current volume level. */
  getVolume(): number {
    return this.currentVolume;
  }

  /** Reset the detector state. */
  reset(): void {
    this.speaking = false;
    this.speakingSince = 0;
    this.silentSince = 0;
    this.currentVolume = 0;
  }
}
