// GAME-ECONOMY-WEALTH-R001 — Calculate player's total net worth
// spec: GAME-ECONOMY-WEALTH-R001

export interface WealthState {
  playerId: string;
  assets: {
    cash: number;
    bankBalance: number;
    vehicles: number;
    property: number;
    inventoryValue: number;
  };
  liabilities: {
    loans: number;
    debts: number;
  };
}

export interface NetWorthResult {
  playerId: string;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  breakdown: string[];
}

/**
 * Calculate the player's net worth.
 * Net Worth = Total Assets - Total Liabilities.
 */
export function calculateNetWorth(state: WealthState): NetWorthResult {
  const totalAssets = state.assets.cash + state.assets.bankBalance +
    state.assets.vehicles + state.assets.property + state.assets.inventoryValue;

  const totalLiabilities = state.liabilities.loans + state.liabilities.debts;
  const netWorth = totalAssets - totalLiabilities;

  const breakdown = [
    `Cash: $${state.assets.cash.toLocaleString()}`,
    `Bank: $${state.assets.bankBalance.toLocaleString()}`,
    `Vehicles: $${state.assets.vehicles.toLocaleString()}`,
    `Property: $${state.assets.property.toLocaleString()}`,
    `Inventory: $${state.assets.inventoryValue.toLocaleString()}`,
    `───`,
    `Total Assets: $${totalAssets.toLocaleString()}`,
    `───`,
    `Loans: -$${state.liabilities.loans.toLocaleString()}`,
    `Debts: -$${state.liabilities.debts.toLocaleString()}`,
    `───`,
    `Net Worth: $${netWorth.toLocaleString()}`,
  ];

  return {
    playerId: state.playerId,
    totalAssets,
    totalLiabilities,
    netWorth,
    breakdown,
  };
}

/**
 * Format net worth with a positive/negative indicator.
 */
export function formatNetWorth(netWorth: number): string {
  if (netWorth >= 0) return `$${netWorth.toLocaleString()}`;
  return `-$${Math.abs(netWorth).toLocaleString()}`;
}

/** Get the wealth tier based on net worth. */
export function getWealthTier(netWorth: number): string {
  if (netWorth >= 1000000) return '👑 Millionaire';
  if (netWorth >= 500000) return '💎 Very Wealthy';
  if (netWorth >= 100000) return '💰 Wealthy';
  if (netWorth >= 50000) return '🟢 Comfortable';
  if (netWorth >= 10000) return '🟡 Average';
  if (netWorth >= 0) return '🔴 Broke';
  return '⚫ In Debt';
}
