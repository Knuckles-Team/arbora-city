// <GAME-ENVIRONMENT-SEASONS-R007>
// Season impact on gameplay

import { SeasonConfig } from '../types.js';

/** Modifiers applied to gameplay based on active season. */
export interface SeasonGameplayModifiers {
  /** Movement speed multiplier. */
  movementMultiplier: number;
  /** Visibility distance multiplier. */
  visibilityMultiplier: number;
  /** Vehicle traction multiplier. */
  tractionMultiplier: number;
  /** Sound distance multiplier. */
  soundMultiplier: number;
  /** Player heat generation modifier. */
  heatModifier: number;
}

/** Default gameplay modifiers for each season. */
const SEASON_MODIFIERS: Record<string, SeasonGameplayModifiers> = {
  spring: { movementMultiplier: 1.0, visibilityMultiplier: 1.0, tractionMultiplier: 1.0, soundMultiplier: 1.0, heatModifier: 0.0 },
  summer: { movementMultiplier: 1.05, visibilityMultiplier: 1.05, tractionMultiplier: 1.0, soundMultiplier: 0.95, heatModifier: 0.2 },
  autumn: { movementMultiplier: 0.95, visibilityMultiplier: 0.9, tractionMultiplier: 0.95, soundMultiplier: 0.9, heatModifier: -0.1 },
  winter: { movementMultiplier: 0.85, visibilityMultiplier: 0.8, tractionMultiplier: 0.7, soundMultiplier: 0.85, heatModifier: -0.3 },
};

/**
 * Gets gameplay modifiers for a given season.
 * @param season - The active season type.
 * @returns The gameplay modifiers.
 */
export function getGameplayModifiers(season: string): SeasonGameplayModifiers {
  return { ...SEASON_MODIFIERS[season] ?? SEASON_MODIFIERS.spring };
}
