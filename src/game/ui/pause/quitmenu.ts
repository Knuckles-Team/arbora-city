// <GAME-UI-PAUSE-MENU-R004>
// Quit to menu — returns from pause to the main menu

import { type MainMenuState } from '../menu/main-menu.js';

export interface QuitToMenuConfig {
  onShowMainMenu: () => MainMenuState;
}

/**
 * Returns the player from the pause state to the main menu.
 */
export function quitToMenu(config: QuitToMenuConfig): MainMenuState {
  const menu = config.onShowMainMenu();
  menu.show();
  return menu;
}
