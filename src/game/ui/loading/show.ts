// <GAME-UI-LOADING-R001>
// Show loading screen

import { createOverlay, showOverlay, createText } from '../dom.js';

export interface LoadingScreenConfig {
  title?: string;
}

export interface LoadingScreenState {
  render: () => HTMLElement;
  show: () => void;
  hide: () => void;
}

const DEFAULT_CONFIG: LoadingScreenConfig = {
  title: 'Loading...',
};

export function createLoadingScreen(config: Partial<LoadingScreenConfig> = {}): LoadingScreenState {
  const cfg: LoadingScreenConfig = { ...DEFAULT_CONFIG, ...config };

  const overlay = createOverlay('loading-screen');
  overlay.style.backgroundColor = '#000000';
  overlay.style.display = 'flex';
  overlay.style.flexDirection = 'column';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.zIndex = '2000';

  const title = createText(cfg.title!, ['loading-text']);
  title.style.color = '#ffffff';
  title.style.fontSize = '28px';
  title.style.fontFamily = 'monospace';
  overlay.appendChild(title);

  document.body.appendChild(overlay);

  return {
    render: () => overlay,
    show: () => showOverlay(overlay),
    hide: () => {
      overlay.style.display = 'none';
    },
  };
}
