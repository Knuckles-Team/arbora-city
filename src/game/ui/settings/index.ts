// <GAME-UI-SETTINGS-MENU-R001>
// <GAME-UI-SETTINGS-MENU-R002>
// <GAME-UI-SETTINGS-MENU-R003>
// <GAME-UI-SETTINGS-MENU-R004>
// <GAME-UI-SETTINGS-MENU-R005>
// Settings menu module public API

export { createSettingsMenu, type SettingsMenuConfig, type SettingsMenuState } from './show.js';
export { createSettingsNavigation, type SettingsSection } from './navigate.js';
export { saveSettings, type Preferences, type SaveResult } from './save.js';
export { restoreDefaults, DEFAULT_PREFERENCES } from './restore.js';
export { previewSettings, type PreviewResult } from './preview.js';
