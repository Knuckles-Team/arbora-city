// <CITY-HUD-R027>
// <CITY-HUD-R027>
// <CITY-HUD-R027>
// <CITY-HUD-R027>
// <CITY-HUD-R027>
// <CITY-HUD-R027>
// Main menu module public API

export { showMainMenu } from './show.js';
export { createMenuNavigation, type MenuItem } from './navigate.js';
export { attachMenuClicks, isMenuButton } from './click.js';
export { createTransition, type TransitionState } from './transition.js';
export { transitionToSettings } from './settings.js';
export { handleQuit, canQuit } from './quit.js';
