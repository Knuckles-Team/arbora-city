// GAME-ECONOMY-WEALTH-R004 — Display player's net worth
// spec: GAME-ECONOMY-WEALTH-R004

import { WealthState, calculateNetWorth, getWealthTier } from './calc.js';
import { getTotalAssets } from './assets.js';
import { getTotalLiabilities } from './liabilities.js';

export interface WealthDisplay {
  playerId: string;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  tier: string;
  formattedNetWorth: string;
  assetsBreakdown: string[];
  liabilitiesBreakdown: string[];
  isPositive: boolean;
}

/**
 * Build the complete net worth display.
 */
export function displayNetWorth(state: WealthState): WealthDisplay {
  const result = calculateNetWorth(state);
  const totalAssets = getTotalAssets(state);
  const totalLiabilities = getTotalLiabilities(state);
  const netWorth = totalAssets - totalLiabilities;
  const tier = getWealthTier(netWorth);

  const assetsBreakdown = [
    `Cash: $${state.assets.cash.toLocaleString()}`,
    `Bank: $${state.assets.bankBalance.toLocaleString()}`,
    `Vehicles: $${state.assets.vehicles.toLocaleString()}`,
    `Property: $${state.assets.property.toLocaleString()}`,
    `Inventory: $${state.assets.inventoryValue.toLocaleString()}`,
  ];

  const liabilitiesBreakdown = [
    `Loans: $${state.liabilities.loans.toLocaleString()}`,
    `Debts: $${state.liabilities.debts.toLocaleString()}`,
  ];

  return {
    playerId: state.playerId,
    totalAssets,
    totalLiabilities,
    netWorth,
    tier,
    formattedNetWorth: netWorth >= 0 ? `$${netWorth.toLocaleString()}` : `-$${Math.abs(netWorth).toLocaleString()}`,
    assetsBreakdown,
    liabilitiesBreakdown,
    isPositive: netWorth >= 0,
  };
}

/**
 * Get a formatted wealth report as a string.
 */
export function formatWealthReport(state: WealthState): string {
  const display = displayNetWorth(state);
  const lines: string[] = [
    `═══ Wealth Report ═══`,
    display.tier,
    ``,
    `── Assets ──`,
    ...display.assetsBreakdown,
    `Total: $${display.totalAssets.toLocaleString()}`,
    ``,
    `── Liabilities ──`,
    ...display.liabilitiesBreakdown,
    `Total: $${display.totalLiabilities.toLocaleString()}`,
    ``,
    `── Net Worth ──`,
    display.isPositive ? `+$${display.totalAssets.toLocaleString()}` : `-$${Math.abs(display.totalAssets).toLocaleString()}`,
    `= $${display.netWorth.toLocaleString()}`,
  ];

  return lines.join('\n');
}
