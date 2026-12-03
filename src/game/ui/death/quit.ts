// <CITY-HUD-R030>
// Quit option — return to main menu from death screen

import { type MainMenuState } from '../menu/main-menu.js';

export interface QuitFromDeathConfig {
  onShowMainMenu: () => MainMenuState;
}

/**
 * Returns the player from the death screen to the main menu.
 */
export function quitFromDeath(config: QuitFromDeathConfig): MainMenuState {
  const menu = config.onShowMainMenu();
  menu.show();
  return menu;
}
