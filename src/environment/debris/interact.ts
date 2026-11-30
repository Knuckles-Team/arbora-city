// GAME-ENVIRONMENT-DEBRIS-R004 — Player interaction with debris

import { DebrisInstance, DebrisType } from '../types.ts';
import type { Position3 } from '../types.ts';
import { getDebrisPlacer } from './place.ts';
import { getDebrisTypeRegistry } from './define.ts';

/**
 * Interaction result when the player interacts with debris.
 */
export interface DebrisInteractionResult {
  /** Whether the interaction succeeded. */
  success: boolean;
  /** Number of debris instances affected. */
  affectedCount: number;
  /** Whether sound should play. */
  playsSound: boolean;
}

/**
 * Check if a player position is near any debris instance.
 */
function findNearbyDebris(
  playerPos: Position3,
  interactionRadius: number
): DebrisInstance[] {
  const placer = getDebrisPlacer();
  const instances = placer.getInstances();

  return instances.filter((d) => {
    const dx = d.position.x - playerPos.x;
    const dz = d.position.z - playerPos.z;
    return dx * dx + dz * dz <= interactionRadius * interactionRadius;
  });
}

/**
 * Player walks through debris, creating interaction.
 */
export function walkThroughDebris(
  playerPos: Position3
): DebrisInteractionResult {
  const nearby = findNearbyDebris(playerPos, 2.0);
  if (nearby.length === 0) {
    return { success: false, affectedCount: 0, playsSound: false };
  }

  let soundPlays = false;
  for (const instance of nearby) {
    const config = getDebrisTypeRegistry().getConfig(instance.type);
    if (config?.makesSound) {
      soundPlays = true;
    }
    // Disperse debris by slightly moving position
    instance.phaseOffset += Math.PI;
    instance.animated = true;
  }

  return { success: true, affectedCount: nearby.length, playsSound: soundPlays };
}

/**
 * Player picks up a specific debris type.
 */
export function pickUpDebris(
  playerPos: Position3,
  type: DebrisType
): DebrisInstance[] {
  const placer = getDebrisPlacer();
  const nearby = findNearbyDebris(playerPos, 1.5);
  const matching = nearby.filter((d) => d.type === type);

  for (const instance of matching) {
    placer.remove(instance);
  }

  return matching;
}
