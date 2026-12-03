// <CITY-HUD-R027>
// Main menu overlay with start and settings buttons

import { createOverlay, showOverlay, hideOverlay, createButton, createHeading } from '../dom.js';

export interface MainMenuConfig {
  startLabel: string;
  settingsLabel: string;
  title: string;
  onstart: () => void;
  onsettings: () => void;
}

export interface MainMenuState {
  visible: boolean;
  onstart: () => void;
  onsettings: () => void;
  show: () => void;
  hide: () => void;
  overlay: HTMLElement;
}

const DEFAULT_CONFIG: MainMenuConfig = {
  startLabel: 'Start Game',
  settingsLabel: 'Settings',
  title: 'Main Menu',
  onstart: () => {},
  onsettings: () => {},
};

export function createMainMenu(config: Partial<MainMenuConfig> = {}): MainMenuState {
  const cfg: MainMenuConfig = { ...DEFAULT_CONFIG, ...config };

  const overlay = createOverlay('main-menu');
  overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.85)';
  overlay.style.flexDirection = 'column';
  overlay.style.gap = '20px';

  const title = createHeading(1, cfg.title);
  title.style.color = '#ffffff';
  title.style.fontSize = '36px';
  title.style.marginBottom = '30px';
  overlay.appendChild(title);

  const startBtn = createButton(cfg.startLabel);
  startBtn.style.width = '200px';
  startBtn.style.padding = '12px 24px';
  startBtn.style.fontSize = '18px';
  startBtn.addEventListener('click', () => {
    hideOverlay(overlay);
    cfg.onstart?.();
  });
  overlay.appendChild(startBtn);

  const settingsBtn = createButton(cfg.settingsLabel);
  settingsBtn.style.width = '200px';
  settingsBtn.style.padding = '12px 24px';
  settingsBtn.style.fontSize = '18px';
  settingsBtn.addEventListener('click', () => {
    hideOverlay(overlay);
    cfg.onsettings?.();
  });
  overlay.appendChild(settingsBtn);

  document.body.appendChild(overlay);

  return {
    visible: false,
    get onstart(): () => void { return cfg.onstart; }
    ,
    set onstart(fn: () => void) { cfg.onstart = fn; },
    get onsettings(): () => void { return cfg.onsettings; }
    ,
    set onsettings(fn: () => void) { cfg.onsettings = fn; },
    show: () => { showOverlay(overlay); overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.85)'; },
    hide: () => { hideOverlay(overlay); },
    overlay,
  };
}
