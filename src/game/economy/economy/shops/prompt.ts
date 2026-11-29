// <SPEC-ID>-R008
// GAME-ECONOMY-SHOPS-R008
// Shop interaction prompt. The game shows an interaction prompt when near a shop.

import { getPlacedShop } from './define.js';
import type { PlacedShop } from './place.js';

export interface InteractionPrompt {
  shopId: string;
  shopName: string;
  distance: number;
  promptText: string;
  isActive: boolean;
}

export function showInteractionPrompt(
  shopId: string,
  playerPosition: { x: number; y: number; z: number },
): InteractionPrompt {
  const placed = getPlacedShop(shopId);
  if (!placed || !placed.isActive) {
    throw new Error(`Shop not placed or inactive: ${shopId}`);
  }

  const dx = playerPosition.x - placed.location.x;
  const dy = playerPosition.y - placed.location.y;
  const dz = playerPosition.z - placed.location.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

  if (distance > 10) {
    throw new Error('Player too far from shop');
  }

  return {
    shopId,
    shopName: shopId,
    distance: Math.round(distance * 100) / 100,
    promptText: `Press E to interact with ${shopId}`,
    isActive: true,
  };
}
