// GAME-AI-PERCEPTION-R004
// Line of sight check: check line of sight between NPC and target

export interface Obstacle {
  id: string;
  position: { x: number; y: number; z: number };
  radius: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export function checkLineOfSight(
  startPos: Vec3,
  endPos: Vec3,
  obstacles: Obstacle[],
): { hasLineOfSight: boolean; blockedBy?: string } {
  const dx = endPos.x - startPos.x;
  const dy = endPos.y - startPos.y;
  const dz = endPos.z - startPos.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (distance === 0) return { hasLineOfSight: true };

  for (const obs of obstacles) {
    const closestDist = closestPointOnLineDist(startPos, endPos, obs.position);
    if (closestDist < obs.radius) {
      return { hasLineOfSight: false, blockedBy: obs.id };
    }
  }
  return { hasLineOfSight: true };
}

function closestPointOnLineDist(
  start: Vec3,
  end: Vec3,
  point: Vec3,
): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dz = end.z - start.z;
  const t = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy + (point.z - start.z) * dz) / (dx * dx + dy * dy + dz * dz)));
  const cx = start.x + t * dx;
  const cy = start.y + t * dy;
  const cz = start.z + t * dz;
  const pdx = point.x - cx;
  const pdy = point.y - cy;
  const pdz = point.z - cz;
  return Math.sqrt(pdx * pdx + pdy * pdy + pdz * pdz);
}
