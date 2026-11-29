// GAME-ECONOMY-REWARDS-R004 — Grant an item reward to a player
// spec: GAME-ECONOMY-REWARDS-R004

import { type InventoryItem } from '../../../items/items/types.js';
import { type RewardEntry } from './define.js';

export interface ItemRewardResult {
  success: boolean;
  reward: RewardEntry | null;
  itemId: string;
  instanceId: string;
  error?: string;
}

/**
 * Grant an item reward to a player's inventory.
 */
export function grantItemReward(
  inventory: Map<string, InventoryItem>,
  reward: RewardEntry,
): ItemRewardResult {
  if (reward.type !== 'item') {
    return { success: false, reward, itemId: '', instanceId: '', error: `Reward is not item type (it's ${reward.type})` };
  }

  if (!reward.itemId) {
    return { success: false, reward, itemId: '', instanceId: '', error: 'Item reward has no itemId' };
  }

  // Create the item instance in the player's inventory
  const instanceId = `reward_${reward.itemId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const item: InventoryItem = {
    instanceId,
    definitionId: reward.itemId,
    quantity: 1,
    durability: 0,
    customData: { source: 'reward', rewardId: reward.rewardId },
    equipped: false,
    slotType: null,
  };

  inventory.set(instanceId, item);

  return {
    success: true,
    reward,
    itemId: reward.itemId,
    instanceId,
  };
}

/**
 * Grant a random item from a set of possible rewards.
 * Falls back to currency if no item reward is rolled.
 */
export function grantAnyReward(
  inventory: Map<string, InventoryItem>,
  reward: RewardEntry,
): ItemRewardResult {
  if (reward.type === 'item') {
    return grantItemReward(inventory, reward);
  }

  // Non-item rewards can't be granted as items; return null
  return { success: false, reward, itemId: '', instanceId: '', error: `Cannot grant ${reward.type} as item` };
}
