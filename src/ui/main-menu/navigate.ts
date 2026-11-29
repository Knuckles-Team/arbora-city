// <GAME-UI-MAIN-MENU-R002>
// Main menu keyboard/gamepad navigation

export type MenuItem = 'start' | 'settings';

export interface NavigationState {
  focusedItem: MenuItem;
  focusNext: () => MenuItem;
  focusPrev: () => MenuItem;
}

/**
 * Manages keyboard/gamepad focus navigation through menu items.
 */
export function createMenuNavigation(items: MenuItem[] = ['start', 'settings']): NavigationState {
  let focusedItem = items[0];

  const itemIndex = (item: MenuItem): number => items.indexOf(item);

  return {
    get focusedItem(): MenuItem { return focusedItem; },
    focusNext: (): MenuItem => {
      const idx = (itemIndex(focusedItem) + 1) % items.length;
      focusedItem = items[idx];
      return focusedItem;
    },
    focusPrev: (): MenuItem => {
      const idx = (itemIndex(focusedItem) - 1 + items.length) % items.length;
      focusedItem = items[idx];
      return focusedItem;
    },
  };
}
