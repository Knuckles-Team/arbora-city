// GAME-ECONOMY-WEALTH-R002 — Track player assets (vehicles, property, etc.)
// spec: GAME-ECONOMY-WEALTH-R002

import { type WealthState } from './calc.js';

export interface AssetUpdate {
  cash?: number;
  bankBalance?: number;
  vehicles?: number;
  property?: number;
  inventoryValue?: number;
}

/**
 * Update the cash asset value.
 */
export function setCash(state: WealthState, cash: number): void {
  state.assets.cash = cash;
}

/**
 * Update the bank balance asset value.
 */
export function setBankBalance(state: WealthState, balance: number): void {
  state.assets.bankBalance = balance;
}

/**
 * Add a vehicle's value to the assets.
 */
export function addVehicle(state: WealthState, value: number): void {
  state.assets.vehicles += value;
}

/**
 * Remove a vehicle's value from assets (e.g., when sold).
 */
export function removeVehicle(state: WealthState, value: number): void {
  state.assets.vehicles = Math.max(0, state.assets.vehicles - value);
}

/**
 * Update property value.
 */
export function setProperty(state: WealthState, value: number): void {
  state.assets.property = value;
}

/**
 * Set inventory value.
 */
export function setInventoryValue(state: WealthState, value: number): void {
  state.assets.inventoryValue = value;
}

/**
 * Update multiple asset values at once.
 */
export function updateAssets(state: WealthState, updates: AssetUpdate): void {
  if (updates.cash !== undefined) state.assets.cash = updates.cash;
  if (updates.bankBalance !== undefined) state.assets.bankBalance = updates.bankBalance;
  if (updates.vehicles !== undefined) state.assets.vehicles = updates.vehicles;
  if (updates.property !== undefined) state.assets.property = updates.property;
  if (updates.inventoryValue !== undefined) state.assets.inventoryValue = updates.inventoryValue;
}

/** Get total asset value. */
export function getTotalAssets(state: WealthState): number {
  return state.assets.cash + state.assets.bankBalance +
    state.assets.vehicles + state.assets.property + state.assets.inventoryValue;
}
