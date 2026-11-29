// GAME-AI-PERCEPTION-R001
// Visual detection: detect the player visually by an NPC

import type { Vec3 } from '../types.js';

export interface DetectableEntity {
  id: string;
  position: Vec3;
  size: number;
  type: 'player' | 'npc' | 'obstacle';
}

export function detectPlayerVisually(
  npcPos: Vec3,
  playerPos: Vec3,
  fov: number,
  maxRange: number,
): boolean {
  const dx = playerPos.x - npcPos.x;
  const dz = playerPos.z - npcPos.z;
  const dist = Math.sqrt(dx * dx + dz * dz);
  if (dist > maxRange) return false;
  const angle = Math.atan2(dx, dz) * (180 / Math.PI);
  const relativeAngle = ((angle % 360) + 360) % 360;
  return relativeAngle <= fov;
}

export function getAllVisibleEntities(
  npcPos: Vec3,
  entities: DetectableEntity[],
  fov: number,
  maxRange: number,
): DetectableEntity[] {
  return entities.filter(
    (e) => e.type !== 'obstacle' && detectPlayerVisually(npcPos, e.position, fov, maxRange),
  );
}
