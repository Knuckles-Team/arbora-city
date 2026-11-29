// GAME-ITEMS-MAPS-R005 — Show item icons on the map
// spec: GAME-ITEMS-MAPS-R005

import { type MapMarker } from '../types.js';
import { type MapViewState } from './open.js';
import { addMarker, markerRegistry, toggleMarkerVisibility } from './marker.js';

export interface ItemMapIcon {
  itemId: string;
  itemName: string;
  position: { x: number; y: number };
  icon: string;
  rarity?: string;
  pickedUp: boolean;
}

/**
 * Register an item's position on the map for display.
 * Returns the marker details for the HUD to render.
 */
export function showItemOnMap(
  mapState: MapViewState,
  item: ItemMapIcon,
): { marker: MapMarker; active: boolean } {
  const markerId = `item_${item.itemId}`;
  if (!mapState.active) {
    return { marker: { id: markerId, position: item.position, icon: item.icon, label: item.itemName, visible: false }, active: false };
  }

  // Add marker using the shared marker registry from marker.ts
  addMarker(mapState, {
    id: markerId,
    position: item.position,
    icon: item.icon,
    label: item.itemName,
  });

  return { marker: { id: markerId, position: item.position, icon: item.icon, label: item.itemName, visible: true }, active: true };
}

/**
 * Hide an item icon after it has been picked up.
 */
export function hidePickedUpItem(mapState: MapViewState, itemId: string): boolean {
  return toggleMarkerVisibility(mapState, `item_${itemId}`, false);
}

/**
 * List all item icons currently shown on the map.
 */
export function listItemIcons(): ItemMapIcon[] {
  const icons: ItemMapIcon[] = [];
  for (const [markerId, marker] of markerRegistry.entries()) {
    if (markerId.startsWith('item_') && marker.visible) {
      icons.push({
        itemId: markerId.replace('item_', ''),
        itemName: marker.label,
        position: marker.position,
        icon: marker.icon,
        pickedUp: false,
      });
    }
  }
  return icons;
}
