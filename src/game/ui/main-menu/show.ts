// <GAME-UI-MAIN-MENU-R001>
// Show the main menu

import { createMainMenu, type MainMenuState } from '../menu/main-menu.js';

export interface MainMenuShowOptions {
  title?: string;
  startLabel?: string;
  settingsLabel?: string;
}

/**
 * Shows the main menu overlay.
 */
export function showMainMenu(options: MainMenuShowOptions = {}): MainMenuState {
  return createMainMenu({
    title: options.title ?? 'Main Menu',
    startLabel: options.startLabel ?? 'Start Game',
    settingsLabel: options.settingsLabel ?? 'Settings',
  });
}
