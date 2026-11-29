// <GAME-UI-PAUSE-MENU-R001>
// <GAME-UI-PAUSE-MENU-R002>
// <GAME-UI-PAUSE-MENU-R003>
// <GAME-UI-PAUSE-MENU-R004>
// <GAME-UI-PAUSE-MENU-R005>
// Pause menu module public API

export { createPauseMenu, type PauseMenuConfig, type PauseMenuState } from './trigger.js';
export { createResume, type ResumeState } from './resume.js';
export { saveAndQuit } from './savequit.js';
export { quitToMenu } from './quitmenu.js';
export { openSettingsFromPause } from './settings.js';
