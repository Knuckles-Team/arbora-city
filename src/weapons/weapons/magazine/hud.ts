// GAME-WEAPONS-MAGAZINE-R003

import { getMagazineAmmo, getReserveAmmo, getMagazinePercent } from './track.js';

/** HUD ammo display data */
export interface AmmoDisplayData {
  current: number;
  reserve: number;
  percent: number;
  color: string;
}

/**
 * Shows magazine ammo on HUD.
 * Returns display data for HUD rendering.
 * @param weaponId - The weapon ID
 * @returns HUD display data
 */
export function showMagazineHud(weaponId: string): AmmoDisplayData {
  const current = getMagazineAmmo(weaponId);
  const reserve = getReserveAmmo(weaponId);
  const percent = getMagazinePercent(weaponId);

  let color = '#FFFFFF';
  if (percent < 0.25) color = '#FF0000';
  else if (percent < 0.5) color = '#FFFF00';

  return {
    current,
    reserve,
    percent,
    color,
  };
}
