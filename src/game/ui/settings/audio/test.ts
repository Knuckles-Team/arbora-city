// <GAME-UI-SETTINGS-AUDIO-R001>
// <GAME-UI-SETTINGS-AUDIO-R002>
// <GAME-UI-SETTINGS-AUDIO-R003>
// <GAME-UI-SETTINGS-AUDIO-R004>
// <GAME-UI-SETTINGS-AUDIO-R005>
// Audio test channel module — plays a test sound

export type AudioChannel = 'music' | 'sfx' | 'ambience' | 'voice';

export interface TestSoundResult {
  success: boolean;
  channel: AudioChannel;
  message: string;
}

/**
 * Plays a short test tone on the specified channel.
 * Uses a synthetic tone so no audio files are needed.
 */
export function playTestSound(
  channel: AudioChannel = 'sfx',
  volume: number = 0.5,
): TestSoundResult {
  try {
    // Try using Web Audio API
    if (typeof window !== 'undefined' && window.AudioContext) {
      const ctx = new AudioContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      // Different tones per channel
      const frequencies: Record<AudioChannel, number> = {
        music: 440,
        sfx: 660,
        ambience: 220,
        voice: 330,
      };

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequencies[channel], ctx.currentTime);
      gainNode.gain.setValueAtTime(volume * 0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.5);

      return { success: true, channel, message: 'Test sound played' };
    }

    // Fallback for environments without AudioContext
    return { success: false, channel, message: 'Audio context not available' };
  } catch {
    return { success: false, channel, message: 'Failed to play test sound' };
  }
}
