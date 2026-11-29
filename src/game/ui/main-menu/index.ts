// <GAME-UI-MAIN-MENU-R001>
// <GAME-UI-MAIN-MENU-R002>
// <GAME-UI-MAIN-MENU-R003>
// <GAME-UI-MAIN-MENU-R004>
// <GAME-UI-MAIN-MENU-R005>
// <GAME-UI-MAIN-MENU-R006>
// Main menu module public API

export { showMainMenu } from './show.ts';
export { createMenuNavigation, MenuItem } from './navigate.ts';
export { attachMenuClicks, isMenuButton } from './click.ts';
export { createTransition, TransitionState } from './transition.ts';
export { transitionToSettings } from './settings.ts';
export { handleQuit, canQuit } from './quit.ts';
