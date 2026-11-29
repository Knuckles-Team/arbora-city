// <SPEC-GAME-NETWORKING-VOICE-R006>

/**
 * Mute control — mutes and unmutes a player's microphone.
 */
export class MuteControl {
  private mutedPlayers: Set<number> = new Set();
  private localMuted = false;
  private readonly onMuteChange: (playerId: number, muted: boolean) => void;

  constructor(options: {
    onMuteChange?: (playerId: number, muted: boolean) => void;
  } = {}) {
    this.onMuteChange = options.onMuteChange ?? (() => {});
  }

  /**
   * Mute a specific player's microphone.
   */
  mutePlayer(playerId: number): void {
    this.mutedPlayers.add(playerId);
    this.onMuteChange(playerId, true);
  }

  /**
   * Unmute a specific player's microphone.
   */
  unmutePlayer(playerId: number): void {
    this.mutedPlayers.delete(playerId);
    this.onMuteChange(playerId, false);
  }

  /**
   * Toggle a player's mute state.
   */
  togglePlayerMute(playerId: number): boolean {
    if (this.mutedPlayers.has(playerId)) {
      this.unmutePlayer(playerId);
      return false;
    }
    this.mutePlayer(playerId);
    return true;
  }

  /**
   * Mute the local player's microphone.
   */
  muteLocal(): void {
    this.localMuted = true;
    this.onMuteChange(0, true);
  }

  /**
   * Unmute the local player's microphone.
   */
  unmuteLocal(): void {
    this.localMuted = false;
    this.onMuteChange(0, false);
  }

  /** Check if a player is muted. */
  isMuted(playerId: number): boolean {
    if (playerId === 0) return this.localMuted;
    return this.mutedPlayers.has(playerId);
  }

  /** Get all muted player IDs. */
  getMutedPlayers(): ReadonlySet<number> {
    return new Set(this.mutedPlayers);
  }

  /** Check if local player is muted. */
  isLocalMuted(): boolean {
    return this.localMuted;
  }
}
