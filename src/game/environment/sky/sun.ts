// GAME-ENVIRONMENT-SKY-R003 — Sun position based on time

/**
 * Sun position in the sky.
 */
export interface SunPosition {
  /** Azimuth angle in degrees [0, 360). 0 = north, 90 = east. */
  azimuth: number;
  /** Elevation angle in degrees [-90, 90]. 90 = directly overhead. */
  elevation: number;
  /** Whether the sun is currently above the horizon. */
  aboveHorizon: boolean;
}

/**
 * Calculate sun position from game time (0-24 hours).
 */
export function getSunPosition(hours: number): SunPosition {
  // Map hours to azimuth: 6am = sunrise (east, 90°), noon = overhead, 6pm = sunset (west, 270°)
  const normalizedHour = ((hours % 24) + 24) % 24;

  // Azimuth: sun rises at 6am (90°), sets at 6pm (270°)
  // Using a simple arc: azimuth = 90 + normalizedHour * 7.5
  // At hour 6: 90 + 45 = 135 (SE), hour 12: 90 + 90 = 180 (S), hour 18: 90 + 135 = 225 (SW)
  const azimuth = 90 + normalizedHour * 7.5;

  // Elevation: sinusoidal, peak at noon, zero at sunrise (6am) and sunset (6pm)
  const hoursFromNoon = Math.abs(normalizedHour - 12);
  const elevation = 90 * Math.max(0, 1 - hoursFromNoon / 12);

  return {
    azimuth: azimuth % 360,
    elevation,
    aboveHorizon: elevation > 0,
  };
}

/**
 * Calculate sun position from minutes of day (0-1440).
 */
export function getSunPositionFromMinutes(totalMinutes: number): SunPosition {
  const hours = totalMinutes / 60;
  return getSunPosition(hours);
}
