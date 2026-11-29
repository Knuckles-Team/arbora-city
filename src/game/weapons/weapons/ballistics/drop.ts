// GAME-WEAPONS-BALLISTICS-R002

const GRAVITY = 9.81;

export function applyBulletDrop(_muzzleVelocity: number, timeOfFlight: number): number {
  return 0.5 * GRAVITY * timeOfFlight * timeOfFlight;
}

export function getTimeOfFlight(distance: number, muzzleVelocity: number): number {
  if (muzzleVelocity <= 0) return 0;
  return distance / muzzleVelocity;
}

export function calculateDropCurve(
  muzzleVelocity: number,
  maxDistance: number,
  steps: number = 20,
): { distance: number; drop: number }[] {
  const result: { distance: number; drop: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const distance = (maxDistance / steps) * i;
    const timeOfFlight = getTimeOfFlight(distance, muzzleVelocity);
    result.push({ distance, drop: applyBulletDrop(muzzleVelocity, timeOfFlight) });
  }
  return result;
}
