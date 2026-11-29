// GAME-ITEMS-AMMO-R005 — Show ammo on HUD
// spec: GAME-ITEMS-AMMO-R005

import { InventoryItem } from './types.js';
import { AmmoCountResult, getAmmoCount } from './ammo-count.js';

/** HUD representation of ammo display. */
export interface AmmoHUDDisplay {
  ammoType: string;
  currentMag: number;
  reserveAmmo: number;
  totalAmmo: number;
  iconUrl: string;
  colorHex: string;
  isVisible: boolean;
}

/**
 * Show current and reserve ammo on the HUD.
 * Constructs a HUD display object from inventory data.
 */
export function buildAmmoHUD(
  inventory: Map<string, InventoryItem>,
  ammoDefinitionId: string,
  currentMag: number,
): AmmoHUDDisplay {
  const count = getAmmoCount(inventory, ammoDefinitionId);
  return {
    ammoType: ammoDefinitionId,
    currentMag,
    reserveAmmo: count.totalQuantity,
    totalAmmo: currentMag + count.totalQuantity,
    iconUrl: `icons/ammo/${ammoDefinitionId}.png`,
    colorHex: count.totalQuantity > 0 ? '#FFFFFF' : '#FF3333',
    isVisible: true,
  };
}

/** Hide ammo display on HUD. */
export function hideAmmoHUD(hudState: AmmoHUDDisplay): AmmoHUDDisplay {
  return { ...hudState, isVisible: false };
}

/** Format ammo text for HUD display: "30 / 120". */
export function formatAmmoText(currentMag: number, reserve: number): string {
  return `${currentMag} / ${reserve}`;
}
