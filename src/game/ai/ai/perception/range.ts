// GAME-AI-PERCEPTION-R003
// Perception range: set the perception range for an NPC

export interface PerceptionRangeConfig {
  visualRange: number;
  auditoryRange: number;
  fov: number;
}

export function setPerceptionRange(
  _npcId: string,
  visualRange: number,
  auditoryRange: number,
): PerceptionRangeConfig {
  const clampedVisual = Math.max(1, Math.min(visualRange, 200));
  const clampedAuditory = Math.max(1, Math.min(auditoryRange, 300));
  return { visualRange: clampedVisual, auditoryRange: clampedAuditory, fov: 60 };
}

export function isInPerceptionRange(
  positionA: { x: number; z: number },
  positionB: { x: number; z: number },
  range: number,
): boolean {
  const dx = positionA.x - positionB.x;
  const dz = positionA.z - positionB.z;
  return Math.sqrt(dx * dx + dz * dz) <= range;
}
