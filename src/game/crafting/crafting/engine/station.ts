// GAME-CRAFTING-ENGINE-R007
// Craft only at a crafting station.

import { type CraftingStation, type RecipeId } from '../types.js';

/**
 * Internal store of crafting stations.
 */
const stations: Map<string, CraftingStation> = new Map();

/**
 * Register a crafting station.
 */
export function registerStation(station: CraftingStation): void {
  stations.set(station.id, station);
}

/**
 * Get a station by ID.
 */
export function getStation(stationId: string): CraftingStation | null {
  return stations.get(stationId) ?? null;
}

/**
 * Check if a recipe can be crafted at a given station.
 * Implements GAME-CRAFTING-ENGINE-R007.
 * @param stationId - The station to check.
 * @param recipeId - The recipe to craft.
 * @returns true if the recipe is available at this station.
 */
export function canCraftAtStation(
  stationId: string,
  recipeId: RecipeId,
): boolean {
  const station = stations.get(stationId);
  if (!station) return false;
  if (station.isBroken) return false;

  // If the station has no recipe restrictions, all recipes are available
  if (station.recipeIds.length === 0) return true;

  return station.recipeIds.includes(recipeId);
}

/**
 * Check if the player is near a crafting station.
 * @param station - The station to check.
 * @param playerPosition - Player's position.
 * @param range - Maximum distance in units.
 */
export function isPlayerNearStation(
  station: CraftingStation,
  playerPosition: { x: number; y: number; z: number },
  range: number = 5,
): boolean {
  const dx = station.position.x - playerPosition.x;
  const dy = station.position.y - playerPosition.y;
  const dz = station.position.z - playerPosition.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
  return distance <= range;
}

/**
 * Check if a station is usable.
 */
export function isStationUsable(stationId: string): boolean {
  const station = stations.get(stationId);
  if (!station) return false;
  return !station.isBroken;
}

/**
 * Get all registered stations.
 */
export function getAllStations(): CraftingStation[] {
  return [...stations.values()];
}

/**
 * Remove a station.
 */
export function removeStation(stationId: string): boolean {
  return stations.delete(stationId);
}

/**
 * Set a station as broken.
 */
export function setStationBroken(stationId: string, broken: boolean): boolean {
  const station = stations.get(stationId);
  if (!station) return false;
  station.isBroken = broken;
  return true;
}
