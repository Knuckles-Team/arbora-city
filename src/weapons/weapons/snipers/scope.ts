// GAME-WEAPONS-SNIPERS-R005

import type { WeaponInstance } from '../types.js';

/** Result of zooming through a sniper scope */
export interface ScopeResult {
  success: boolean;
  zoomLevel: number;
  isZoomed: boolean;
  error?: string;
}

/** Default scope zoom level */
const DEFAULT_SCOPE_ZOOM = 6;

/** Whether the sniper has a scope attachment */
export function hasScope(sniper: WeaponInstance): boolean {
  return 'scope' in sniper.attachments && sniper.attachments.scope !== undefined;
}

/** Get the zoom level for a sniper scope */
export function getZoomLevel(sniper: WeaponInstance): number {
  if (hasScope(sniper)) {
    return sniper.attachments.scope!.modifications.rangeBonus !== undefined
      ? Math.max(2, sniper.attachments.scope!.modifications.rangeBonus / 10)
      : DEFAULT_SCOPE_ZOOM;
  }
  return 0; // No scope = no zoom
}

/** Zoom through sniper scope */
export function zoomSniperScope(sniper: WeaponInstance): ScopeResult {
  if (sniper.state === 'broken') {
    return {
      success: false,
      zoomLevel: 0,
      isZoomed: false,
      error: 'Weapon is broken',
    };
  }

  const zoomLevel = getZoomLevel(sniper);
  if (zoomLevel <= 0) {
    return {
      success: false,
      zoomLevel: 0,
      isZoomed: false,
      error: 'No scope equipped',
    };
  }

  sniper.state = 'zoomed';

  return {
    success: true,
    zoomLevel,
    isZoomed: true,
  };
}

/** Unzoom from scope */
export function unzoomSniperScope(sniper: WeaponInstance): boolean {
  if (sniper.state === 'zoomed') {
    sniper.state = 'idle';
    return true;
  }
  return false;
}
