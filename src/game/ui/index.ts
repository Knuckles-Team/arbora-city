// <GAME-UI-R001>
// <GAME-UI-R002>
// <GAME-UI-R003>
// <GAME-UI-R004>
// <GAME-UI-R005>
// UI module public API

export { createMainMenu, type MainMenuConfig, type MainMenuState } from './menu/main-menu.js';
export { createWantedStars, type StarState } from './hud/stars.js';
export { createMinimap, type MinimapConfig, type TileData, type MinimapState } from './minimap/map.js';
export { createMissionText, type MissionTextState } from './missions/text.js';
export { createSettingsPanel, type SettingsPanelConfig, type SettingsPanelState } from './settings/panel.js';
export * from './dom.js';
