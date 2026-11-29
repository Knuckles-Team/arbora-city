// <GAME-UI-PAUSE-MENU-R004>
// Quit to menu — returns from pause to the main menu

import { MainMenuState } from '../menu/main-menu.ts';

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
