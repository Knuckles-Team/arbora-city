// <GAME-UI-PAUSE-MENU-R001>
// Trigger pause — pauses the game and shows the pause menu

import { createOverlay, showOverlay, hideOverlay, createButton, createHeading } from '../dom.js';

export interface PauseMenuConfig {
  resumeLabel: string;
  saveQuitLabel: string;
  quitLabel: string;
  settingsLabel: string;
  onresume: () => void;
  onsettings: () => void;
  onsaveandquit: () => void;
  onquit: () => void;
}

export interface PauseMenuState {
  render: () => HTMLElement;
  onresume: () => void;
  onsaveandquit: () => void;
  onquit: () => void;
  onsettings: () => void;
  show: () => void;
  hide: () => void;
  isOpen: boolean;
}

const DEFAULT_CONFIG: PauseMenuConfig = {
  resumeLabel: 'Resume',
  saveQuitLabel: 'Save & Quit',
  quitLabel: 'Quit to Menu',
  settingsLabel: 'Settings',
  onresume: () => {},
  onsettings: () => {},
  onsaveandquit: () => {},
  onquit: () => {},
};

export function createPauseMenu(config: Partial<PauseMenuConfig> = {}): PauseMenuState {
  const cfg: PauseMenuConfig = { ...DEFAULT_CONFIG, ...config };
  let isOpen = false;

  const overlay = createOverlay('pause-menu');
  overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.75)';
  overlay.style.gap = '16px';

  const title = createHeading(2, 'Paused');
  title.style.color = '#ffffff';
  title.style.marginBottom = '20px';
  overlay.appendChild(title);

  const resumeBtn = createButton(cfg.resumeLabel);
  resumeBtn.style.width = '200px';
  resumeBtn.style.padding = '10px 20px';
  resumeBtn.style.fontSize = '16px';
  resumeBtn.addEventListener('click', () => {
    hideOverlay(overlay);
    isOpen = false;
    cfg.onresume();
  });
  overlay.appendChild(resumeBtn);

  const settingsBtn = createButton(cfg.settingsLabel);
  settingsBtn.style.width = '200px';
  settingsBtn.style.padding = '10px 20px';
  settingsBtn.style.fontSize = '16px';
  settingsBtn.addEventListener('click', () => {
    cfg.onsettings();
  });
  overlay.appendChild(settingsBtn);

  const saveQuitBtn = createButton(cfg.saveQuitLabel);
  saveQuitBtn.style.width = '200px';
  saveQuitBtn.style.padding = '10px 20px';
  saveQuitBtn.style.fontSize = '16px';
  saveQuitBtn.addEventListener('click', () => {
    hideOverlay(overlay);
    isOpen = false;
    cfg.onsaveandquit();
  });
  overlay.appendChild(saveQuitBtn);

  const quitBtn = createButton(cfg.quitLabel);
  quitBtn.style.width = '200px';
  quitBtn.style.padding = '10px 20px';
  quitBtn.style.fontSize = '16px';
  quitBtn.addEventListener('click', () => {
    hideOverlay(overlay);
    isOpen = false;
    cfg.onquit();
  });
  overlay.appendChild(quitBtn);

  document.body.appendChild(overlay);

  return {
    render: () => overlay,
    onresume: cfg.onresume,
    onsaveandquit: cfg.onsaveandquit,
    onquit: cfg.onquit,
    onsettings: cfg.onsettings,
    show: () => { showOverlay(overlay); isOpen = true; },
    hide: () => { hideOverlay(overlay); isOpen = false; },
    get isOpen(): boolean { return isOpen; },
  };
}
