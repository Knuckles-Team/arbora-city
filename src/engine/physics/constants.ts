/**
 * @file constants.ts
 * @description The character numbers of CITY-AVATAR-R009.2.
 */

// spec: CITY-AVATAR-R009.2
export const CHARACTER = {
  radiusM: 0.3,
  heightM: 1.8,
  maxSlopeDeg: 40,
  /**
   * The `mWalkStairsStepUp` setting. The row states a 0.35 m step; the capsule's rounded base lets the engine
   * climb the setting plus up to 0.1 m, so a setting of 0.25 m gives the measured 0.35 m climb limit (a 0.3 m
   * step climbs, a 0.4 m step blocks). A setting of 0.35 m climbs steps of 0.4 m and more.
   */
  stepUpM: 0.25,
  /** The tallest step the walker climbs in practice, in metres. */
  maxStepM: 0.35,
  stickToFloorM: 0.2,
} as const
