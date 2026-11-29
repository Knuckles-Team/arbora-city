// GAME-GAMEMODE-TEAM-SWAP-R002 — Rebalance teams after a swap

export interface TeamSizes {
  red: number;
  blue: number;
}

/**
 * Rebalance teams after a swap.
 * GAME-GAMEMODE-TEAM-SWAP-R002
 */
export function rebalanceTeams(playerCounts: TeamSizes): TeamSizes {
  const { red, blue } = playerCounts;
  const total = red + blue;
  const target = Math.floor(total / 2);

  if (red > target && blue < target) {
    return { red: target, blue: total - target };
  }
  if (blue > target && red < target) {
    return { red: total - target, blue: target };
  }
  return { red, blue };
}

/**
 * Check if teams need rebalancing (difference > 1).
 */
export function needsRebalance(playerCounts: TeamSizes): boolean {
  return Math.abs(playerCounts.red - playerCounts.blue) > 1;
}

/**
 * Get the rebalance recommendation.
 */
export function getRebalanceRecommendation(playerCounts: TeamSizes): { moveFrom: 'red' | 'blue'; moveTo: 'red' | 'blue'; count: number } {
  const { red, blue } = playerCounts;
  if (red > blue + 1) {
    return { moveFrom: 'red', moveTo: 'blue', count: Math.ceil((red - blue) / 2) };
  }
  if (blue > red + 1) {
    return { moveFrom: 'blue', moveTo: 'red', count: Math.ceil((blue - red) / 2) };
  }
  return { moveFrom: 'red', moveTo: 'blue', count: 0 };
}
