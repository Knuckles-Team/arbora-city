// GAME-ECONOMY-WEALTH-R003 — Track player's liabilities (loans, debts)
// spec: GAME-ECONOMY-WEALTH-R003

import { type WealthState } from './calc.js';

export interface LiabilityUpdate {
  loans?: number;
  debts?: number;
}

/**
 * Update the total loan amount.
 */
export function setLoans(state: WealthState, amount: number): void {
  state.liabilities.loans = Math.max(0, amount);
}

/**
 * Add to total loans (e.g., new loan taken).
 */
export function addLoan(state: WealthState, amount: number): void {
  state.liabilities.loans += amount;
}

/**
 * Reduce loans (e.g., repayment).
 */
export function reduceLoans(state: WealthState, amount: number): void {
  state.liabilities.loans = Math.max(0, state.liabilities.loans - amount);
}

/**
 * Update total debts.
 */
export function setDebts(state: WealthState, amount: number): void {
  state.liabilities.debts = Math.max(0, amount);
}

/**
 * Add to debts.
 */
export function addDebt(state: WealthState, amount: number): void {
  state.liabilities.debts += amount;
}

/**
 * Reduce debts (e.g., settlement).
 */
export function reduceDebts(state: WealthState, amount: number): void {
  state.liabilities.debts = Math.max(0, state.liabilities.debts - amount);
}

/**
 * Update all liabilities at once.
 */
export function updateLiabilities(state: WealthState, updates: LiabilityUpdate): void {
  if (updates.loans !== undefined) state.liabilities.loans = Math.max(0, updates.loans);
  if (updates.debts !== undefined) state.liabilities.debts = Math.max(0, updates.debts);
}

/** Get total liability value. */
export function getTotalLiabilities(state: WealthState): number {
  return state.liabilities.loans + state.liabilities.debts;
}

/** Check if the player is in debt. */
export function isInDebt(state: WealthState): boolean {
  return getTotalLiabilities(state) > 0;
}
