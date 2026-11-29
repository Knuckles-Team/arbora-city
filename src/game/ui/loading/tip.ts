// <GAME-UI-LOADING-R003>
// Show loading tip on the screen

import { createText } from '../dom.js';

export interface TipConfig {
  width: number;
}

export interface LoadingTipState {
  render: () => HTMLElement;
  setTip: (text: string) => void;
  show: () => void;
  hide: () => void;
}

export const LOADING_TIPS: string[] = [
  'Tip: Press ESC to pause the game.',
  'Tip: WASD moves your character.',
  'Tip: Sprint by holding Shift.',
  'Tip: Jump with Space.',
  'Tip: Explore the city to find missions.',
];

export function createLoadingTip(config: Partial<TipConfig> = {}): LoadingTipState {
  const cfg: TipConfig = { width: 0, ...config };

  const tipEl = createText('', ['loading-tip']);
  tipEl.style.color = '#aaaaaa';
  tipEl.style.fontSize = '14px';
  tipEl.style.fontFamily = 'monospace';
  if (cfg.width) {
    tipEl.style.maxWidth = `${cfg.width}px`;
    tipEl.style.textAlign = 'center';
  }

  let currentTip = '';
  let index = 0;

  function cycleTip(): void {
    currentTip = LOADING_TIPS[index];
    tipEl.textContent = currentTip;
    index = (index + 1) % LOADING_TIPS.length;
  }

  cycleTip();

  return {
    render: () => tipEl,
    setTip: (text: string) => {
      currentTip = text;
      tipEl.textContent = text;
    },
    show: () => {
      tipEl.style.display = 'block';
    },
    hide: () => {
      tipEl.style.display = 'none';
    },
  };
}
