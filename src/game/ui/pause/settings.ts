// <GAME-UI-PAUSE-MENU-R005>
// Open settings from pause menu

import { SettingsPanelState } from '../settings/panel.ts';

export interface OpenSettingsConfig {
  onOpenSettings: () => SettingsPanelState;
}

/**
 * Opens the settings panel while the game is paused.
 */
export function openSettingsFromPause(config: OpenSettingsConfig): SettingsPanelState {
  return config.onOpenSettings();
}
