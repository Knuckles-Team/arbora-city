// <GAME-UI-MAIN-MENU-R003>
// Main menu button click handling

export interface MenuClickConfig {
  onstart: () => void;
  onsettings: () => void;
}

/**
 * Attaches click handlers to menu buttons.
 */
export function attachMenuClicks(
  config: MenuClickConfig,
): { onstart: () => void; onsettings: () => void } {
  return {
    onstart: config.onstart,
    onsettings: config.onsettings,
  };
}

/**
 * Validates that a button click target is a menu button.
 */
export function isMenuButton(element: HTMLElement): boolean {
  return element.tagName === 'BUTTON' || element.getAttribute('role') === 'menuitem';
}
