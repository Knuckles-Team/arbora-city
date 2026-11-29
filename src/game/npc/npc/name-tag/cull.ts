// GAME-NPC-NAME-TAG-R002

/**
 * Distance culling for name tags.
 * GAME-NPC-NAME-TAG-R002
 */

import type { NpcId, Vec3 } from '../base-types.js';
import { renderNameTag, getRenderCache } from './render.js';

const defaultMaxDistance = 25;
let maxDistance = defaultMaxDistance;

/**
 * Hide name tags too far from the player.
 * GAME-NPC-NAME-TAG-R002
 */
export function cullNameTags(playerPos: Vec3, maxDist: number = maxDistance): NpcId[] {
  const culled: NpcId[] = [];
  const cache = getRenderCache();

  for (const [npcId, info] of cache) {
    if (!info) continue;

    const dx = info.position.x - playerPos.x;
    const dy = info.position.y - playerPos.y;
    const dz = info.position.z !== undefined && playerPos.z !== undefined
      ? info.position.z - playerPos.z
      : 0;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (dist > maxDist) {
      info.visible = false;
      culled.push(npcId as NpcId);
    } else {
      info.visible = true;
    }
  }

  return culled;
}

export function setMaxDistance(distance: number): void {
  maxDistance = Math.max(1, distance);
}

export function getMaxDistance(): number {
  return maxDistance;
}
