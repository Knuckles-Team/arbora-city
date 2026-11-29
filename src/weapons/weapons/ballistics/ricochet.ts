// GAME-WEAPONS-BALLISTICS-R005

export function handleRicochet(
  bulletAngle: number,
  surfaceNormal: number,
  bulletSpeed: number,
): { ricochet: boolean; newAngle: number; speedMultiplier: number } {
  const impactAngle = Math.abs(bulletAngle - surfaceNormal);
  const maxAngle = Math.PI / 4;

  if (impactAngle > maxAngle || bulletSpeed < 50) {
    return { ricochet: false, newAngle: bulletAngle, speedMultiplier: 0 };
  }

  const reflected = 2 * surfaceNormal - bulletAngle;
  const factor = 0.6 + (1 - impactAngle / maxAngle) * 0.2;

  return {
    ricochet: true,
    newAngle: reflected,
    speedMultiplier: Math.max(0.3, factor),
  };
}
