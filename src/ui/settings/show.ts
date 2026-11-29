// <GAME-UI-SETTINGS-MENU-R001>
// Show settings menu

import { createOverlay, showOverlay, hideOverlay, createHeading } from '../dom.ts';

export interface SettingsMenuConfig {
  title: string;
}

export interface SettingsMenuState {
  render: () => HTMLElement;
  show: () => void;
  hide: () => void;
}

const DEFAULT_CONFIG: SettingsMenuConfig = {
  title: 'Settings',
};

export function createSettingsMenu(config: Partial<SettingsMenuConfig> = {}): SettingsMenuState {
  const cfg: SettingsMenuConfig = { ...DEFAULT_CONFIG, ...config };

  const overlay = createOverlay('settings-menu');
  overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
  overlay.style.gap = '20px';

  const title = createHeading(2, cfg.title);
  title.style.color = '#ffffff';
  title.style.marginBottom = '20px';
  overlay.appendChild(title);

  document.body.appendChild(overlay);

  return {
    render: () => overlay,
    show: () => showOverlay(overlay),
    hide: () => hideOverlay(overlay),
  };
}
