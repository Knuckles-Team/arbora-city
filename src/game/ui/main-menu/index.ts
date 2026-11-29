// <GAME-UI-MAIN-MENU-R001>
// <GAME-UI-MAIN-MENU-R002>
// <GAME-UI-MAIN-MENU-R003>
// <GAME-UI-MAIN-MENU-R004>
// <GAME-UI-MAIN-MENU-R005>
// <GAME-UI-MAIN-MENU-R006>
// Main menu module public API

export { showMainMenu } from './show.js';
export { createMenuNavigation, type MenuItem } from './navigate.js';
export { attachMenuClicks, isMenuButton } from './click.js';
export { createTransition, type TransitionState } from './transition.js';
export { transitionToSettings } from './settings.js';
export { handleQuit, canQuit } from './quit.js';
