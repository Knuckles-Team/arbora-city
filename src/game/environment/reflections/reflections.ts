// GAME-ENVIRONMENT-REFLECTIONS-R001 — Reflection type selection
// GAME-ENVIRONMENT-REFLECTIONS-R002 — Reflection quality level
// GAME-ENVIRONMENT-REFLECTIONS-R003 — Cube map generation for reflections

/** Reflection type. */
export const ReflectionType = {
  None: 'none',
  ScreenSpace: 'screen_space',
  Cubemap: 'cubemap',
  Mixed: 'mixed',
} as const;
export type ReflectionType = (typeof ReflectionType)[keyof typeof ReflectionType];

/** Reflection quality. */
export const ReflectionQuality = {
  Low: 'low',
  Medium: 'medium',
  High: 'high',
  Ultra: 'ultra',
} as const;
export type ReflectionQuality = (typeof ReflectionQuality)[keyof typeof ReflectionQuality];

/** Reflection settings. */
export interface ReflectionSettings {
  type: ReflectionType;
  quality: ReflectionQuality;
  resolution: number;
  /** Distance at which reflections are disabled. */
  maxDistance: number;
  /** Whether reflections are enabled. */
  enabled: boolean;
}

/** Cube map data for reflections. */
export interface CubeMapData {
  /** Cube map face resolutions. */
  faceSize: number;
  /** Face 0: +X (right) */
  face0: Uint8Array;
  /** Face 1: -X (left) */
  face1: Uint8Array;
  /** Face 2: +Y (top) */
  face2: Uint8Array;
  /** Face 3: -Y (bottom) */
  face3: Uint8Array;
  /** Face 4: +Z (front) */
  face4: Uint8Array;
  /** Face 5: -Z (back) */
  face5: Uint8Array;
}

/** Reflection manager. */
export class ReflectionManager {
  private settings: ReflectionSettings = {
    type: ReflectionType.Mixed,
    quality: ReflectionQuality.Medium,
    resolution: 256,
    maxDistance: 100,
    enabled: true,
  };

  private cubeMap: CubeMapData | null = null;

  /**
   * Set the reflection type.
   */
  setType(type: ReflectionType): void {
    this.settings.type = type;
  }

  /**
   * Set the reflection quality level.
   */
  setQuality(quality: ReflectionQuality): void {
    this.settings.quality = quality;

    // Adjust resolution based on quality
    switch (quality) {
      case ReflectionQuality.Low:
        this.settings.resolution = 128;
        break;
      case ReflectionQuality.Medium:
        this.settings.resolution = 256;
        break;
      case ReflectionQuality.High:
        this.settings.resolution = 512;
        break;
      case ReflectionQuality.Ultra:
        this.settings.resolution = 1024;
        break;
    }
  }

  /**
   * Generate a cube map for reflections.
   */
  generateCubeMap(): CubeMapData {
    const size = this.settings.resolution;
    const cubeMap: CubeMapData = {
      faceSize: size,
      face0: new Uint8Array(size * size * 4), // +X
      face1: new Uint8Array(size * size * 4), // -X
      face2: new Uint8Array(size * size * 4), // +Y
      face3: new Uint8Array(size * size * 4), // -Y
      face4: new Uint8Array(size * size * 4), // +Z
      face5: new Uint8Array(size * size * 4), // -Z
    };

    // Generate simple sky-like cubemap data
    const intensity = this.settings.quality === ReflectionQuality.Low ? 10 : 50;
    for (let face = 0; face < 6; face++) {
      const data = [cubeMap.face0, cubeMap.face1, cubeMap.face2, cubeMap.face3, cubeMap.face4, cubeMap.face5][face];
      for (let i = 0; i < data.length; i += 4) {
        // Simple gradient: blue sky on top, darker on bottom
        const y = Math.floor((i / 4) / size);
        const skyFactor = 1 - y / size;
        data[i] = 30 + intensity * skyFactor;     // R
        data[i + 1] = 80 + 100 * skyFactor;       // G
        data[i + 2] = 200 + 55 * skyFactor;       // B
        data[i + 3] = 255;                        // A
      }
    }

    this.cubeMap = cubeMap;
    return cubeMap;
  }

  /**
   * Check if reflections are enabled.
   */
  isEnabled(): boolean {
    return this.settings.enabled;
  }

  /**
   * Enable or disable reflections.
   */
  setEnabled(enabled: boolean): void {
    this.settings.enabled = enabled;
  }

  /**
   * Get current settings.
   */
  getSettings(): ReflectionSettings {
    return this.settings;
  }

  /**
   * Get the current cube map.
   */
  getCubeMap(): CubeMapData | null {
    return this.cubeMap;
  }
}
