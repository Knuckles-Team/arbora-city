// GAME-ECONOMY-REWARDS-R001 — Define a reward table with items and probabilities
// spec: GAME-ECONOMY-REWARDS-R001

export interface RewardEntry {
  rewardId: string;
  name: string;
  type: 'currency' | 'item' | 'xp';
  amount: number;
  probability: number; // 0-1, sum should be 1.0
  itemId?: string;
  description: string;
}

export interface RewardTable {
  tableId: string;
  name: string;
  description: string;
  entries: RewardEntry[];
  isDaily: boolean;
}

export interface DefineResult {
  success: boolean;
  table: RewardTable | null;
  error?: string;
}

/** Reset state for testing. */
export function resetRewardStore(): void {
  rewardTables.clear();
}

const rewardTables: Map<string, RewardTable> = new Map();

/**
 * Define a reward table with weighted entries.
 * The probability of each entry determines its chance of being selected.
 */
export function defineTable(
  tableId: string,
  name: string,
  description: string,
  entries: RewardEntry[],
  isDaily: boolean = false,
): DefineResult {
  if (entries.length === 0) {
    return { success: false, table: null, error: 'Reward table must have at least one entry' };
  }

  // Validate probabilities sum to approximately 1.0
  const totalProbability = entries.reduce((sum, e) => sum + e.probability, 0);
  if (Math.abs(totalProbability - 1.0) > 0.01) {
    return { success: false, table: null, error: `Probabilities sum to ${totalProbability}, expected ~1.0` };
  }

  const table: RewardTable = {
    tableId,
    name,
    description,
    entries,
    isDaily,
  };

  rewardTables.set(tableId, table);
  return { success: true, table };
}

/** Get a reward table by ID. */
export function getTable(id: string): RewardTable | undefined {
  return rewardTables.get(id);
}

/** List all reward tables. */
export function listTables(): RewardTable[] {
  return Array.from(rewardTables.values());
}

/** Get daily reward tables only. */
export function getDailyTables(): RewardTable[] {
  return listTables().filter(t => t.isDaily);
}
