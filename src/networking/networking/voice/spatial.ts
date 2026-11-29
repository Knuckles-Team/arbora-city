// <SPEC-GAME-NETWORKING-VOICE-R007>

/**
 * Voice spatializer — applies spatial audio based on player positions
 * in the game world, adjusting volume and panning for realistic 3D audio.
 */
export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface SpatialAudioConfig {
  /** Maximum hearing distance in world units. */
  maxDistance: number;
  /** Distance at which volume is 100%. */
  closeDistance: number;
  /** Panning sensitivity. */
  panningSensitivity: number;
}

export class VoiceSpatializer {
  private config: SpatialAudioConfig;
  private audioContext: AudioContext | null = null;

  constructor(config: Partial<SpatialAudioConfig> = {}) {
    this.config = {
      maxDistance: config.maxDistance ?? 100,
      closeDistance: config.closeDistance ?? 10,
      panningSensitivity: config.panningSensitivity ?? 0.5,
    };
  }

  /**
   * Calculate the gain (volume) for a voice source based on distance.
   * Uses inverse distance falloff.
   */
  calculateGain(listenerPos: Vector3, sourcePos: Vector3): number {
    const dx = sourcePos.x - listenerPos.x;
    const dz = sourcePos.z - listenerPos.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    if (distance <= this.config.closeDistance) {
      return 1.0;
    }
    if (distance >= this.config.maxDistance) {
      return 0.0;
    }

    // Linear falloff between close and max distance
    const t = (distance - this.config.closeDistance) / (this.config.maxDistance - this.config.closeDistance);
    return 1.0 - t;
  }

  /**
   * Calculate the pan position (-1.0 = hard left, 0.0 = center, 1.0 = hard right).
   */
  calculatePan(listenerPos: Vector3, sourcePos: Vector3): number {
    const dx = sourcePos.x - listenerPos.x;
    const clamped = Math.max(-1, Math.min(1, dx / this.config.maxDistance));
    return clamped * this.config.panningSensitivity;
  }

  /**
   * Get both gain and pan for a source.
   */
  getAudioParams(listenerPos: Vector3, sourcePos: Vector3): { gain: number; pan: number } {
    return {
      gain: this.calculateGain(listenerPos, sourcePos),
      pan: this.calculatePan(listenerPos, sourcePos),
    };
  }
}
