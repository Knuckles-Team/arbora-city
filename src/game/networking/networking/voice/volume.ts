// <SPEC-GAME-NETWORKING-VOICE-R009>

/**
 * Voice volume controller — adjusts the volume of each player's voice
 * independently, allowing per-player mix adjustments.
 */
export class VoiceVolumeController {
  private volumes: Map<number, number> = new Map();
  private masterVolume = 1.0;

  constructor(initialMasterVolume: number = 1.0) {
    this.masterVolume = initialMasterVolume;
  }

  /**
   * Set the volume for a specific player (0–1).
   */
  setPlayerVolume(playerId: number, volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.volumes.set(playerId, clamped);
  }

  /**
   * Get the volume for a specific player.
   */
  getPlayerVolume(playerId: number): number {
    return this.volumes.get(playerId) ?? 1.0;
  }

  /**
   * Set the master volume (0–1).
   */
  setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  /** Get the master volume. */
  getMasterVolume(): number {
    return this.masterVolume;
  }

  /**
   * Get the effective volume (player volume * master volume).
   */
  getEffectiveVolume(playerId: number): number {
    return this.getPlayerVolume(playerId) * this.masterVolume;
  }

  /**
   * Reset a player's volume to default (1.0).
   */
  resetPlayerVolume(playerId: number): void {
    this.volumes.delete(playerId);
  }

  /** Reset all volumes. */
  resetAll(): void {
    this.volumes.clear();
    this.masterVolume = 1.0;
  }

  /** Get all configured volumes. */
  getAllVolumes(): ReadonlyMap<number, number> {
    return new Map(this.volumes);
  }
}
