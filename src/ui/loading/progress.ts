// <GAME-UI-LOADING-R002>
// Update loading progress bar

import { createElement } from '../dom.ts';

export interface ProgressConfig {
  width: number;
  height: number;
  barColor: string;
  backgroundColor: string;
}

export interface LoadingProgressState {
  render: () => HTMLElement;
  setProgress: (value: number) => void;
  getProgress: () => number;
  bar: HTMLElement;
}

const DEFAULT_CONFIG: ProgressConfig = {
  width: 300,
  height: 20,
  barColor: '#4caf50',
  backgroundColor: '#333333',
};

export function createLoadingProgress(config: Partial<ProgressConfig> = {}): LoadingProgressState {
  const cfg: ProgressConfig = { ...DEFAULT_CONFIG, ...config };
  let progress = 0;

  const container = createElement('div', ['loading-progress'], {
    role: 'progressbar',
    'aria-valuenow': '0',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
  });
  container.style.width = `${cfg.width}px`;
  container.style.height = `${cfg.height}px`;
  container.style.backgroundColor = cfg.backgroundColor;
  container.style.borderRadius = '4px';
  container.style.overflow = 'hidden';

  const bar = createElement('div', ['loading-bar']);
  bar.style.height = '100%';
  bar.style.width = '0%';
  bar.style.backgroundColor = cfg.barColor;
  bar.style.transition = 'width 0.2s ease';
  container.appendChild(bar);

  return {
    render: () => container,
    setProgress: (value: number) => {
      progress = Math.max(0, Math.min(100, value));
      bar.style.width = `${progress}%`;
      container.setAttribute('aria-valuenow', String(Math.round(progress)));
    },
    getProgress: (): number => progress,
    bar,
  };
}
