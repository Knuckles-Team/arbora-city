// GAME-ECONOMY-AUCTIONS-R005 — Deliver auction item to winner
// spec: GAME-ECONOMY-AUCTIONS-R005

import { Auction, AuctionItem } from './create.js';

export interface DeliveryResult {
  delivered: boolean;
  itemId: string;
  recipientId: string;
  reason: string;
}

export interface PlayerInventory {
  playerId: string;
  items: Map<string, AuctionItem>;
  capacity: number;
}

/**
 * Deliver the winning item to the highest bidder.
 * Returns a delivery result with success/failure status.
 */
export function deliverAuctionItem(
  auction: Auction,
  inventory: PlayerInventory,
): DeliveryResult {
  if (!auction.highestBidder) {
    return {
      delivered: false,
      itemId: auction.item.itemId,
      recipientId: inventory.playerId,
      reason: 'No winner to receive item',
    };
  }

  if (!auction.highestBidder) {
    return {
      delivered: false,
      itemId: auction.item.itemId,
      recipientId: inventory.playerId,
      reason: 'No winner to receive item',
    };
  }

  if (auction.status !== 'completed') {
    return {
      delivered: false,
      itemId: auction.item.itemId,
      recipientId: inventory.playerId,
      reason: 'Auction has not been completed',
    };
  }

  if (inventory.playerId !== auction.highestBidder) {
    return {
      delivered: false,
      itemId: auction.item.itemId,
      recipientId: inventory.playerId,
      reason: 'Inventory does not belong to winner',
    };
  }

  if (inventory.items.size >= inventory.capacity) {
    return {
      delivered: false,
      itemId: auction.item.itemId,
      recipientId: inventory.playerId,
      reason: 'Inventory is full',
    };
  }

  // Deliver the item
  inventory.items.set(auction.item.itemId, { ...auction.item });

  return {
    delivered: true,
    itemId: auction.item.itemId,
    recipientId: inventory.playerId,
    reason: 'Item delivered successfully',
  };
}

/**
 * Check if a player's inventory has room for the auction item.
 */
export function hasInventoryRoom(
  inventory: PlayerInventory,
  auction: Auction,
): boolean {
  if (auction.status !== 'completed') return false;
  if (!auction.highestBidder) return false;
  if (auction.highestBidder !== inventory.playerId) return false;
  return inventory.items.size < inventory.capacity;
}

/**
 * Remove an item from a player's inventory.
 */
export function removeItem(
  inventory: PlayerInventory,
  itemId: string,
): boolean {
  return inventory.items.delete(itemId);
}
