// <CITY-HUD-R018>
// Wanted star HUD — renders filled and empty star icons

import { createText, createElement } from '../dom.js';

export interface StarConfig {
  maxStars: number;
}

export interface StarState {
  wantedLevel: number;
  render: () => HTMLElement;
  setWantedLevel: (level: number) => void;
  readonly stars: HTMLElement[];
}

const DEFAULT_CONFIG: StarConfig = {
  maxStars: 5,
};

export function createWantedStars(config: Partial<StarConfig> = {}): StarState {
  const cfg: StarConfig = { ...DEFAULT_CONFIG, ...config };
  let wantedLevel = 0;

  const container = createElement('div', ['hud-stars'], {
    role: 'img',
    'aria-label': 'Wanted level',
  });
  container.style.position = 'absolute';
  container.style.top = '10px';
  container.style.right = '10px';
  container.style.display = 'flex';
  container.style.gap = '4px';
  container.style.zIndex = '100';

  const stars: HTMLElement[] = [];
  for (let i = 0; i < cfg.maxStars; i++) {
    const star = createText('★', ['star-icon']);
    star.style.color = '#888888';
    star.style.fontSize = '24px';
    star.style.cursor = 'default';
    container.appendChild(star);
    stars.push(star);
  }

  document.body.appendChild(container);

  function updateStars(): void {
    for (let i = 0; i < stars.length; i++) {
      stars[i].style.color = i < wantedLevel ? '#ffcc00' : '#888888';
    }
  }

  return {
    get wantedLevel(): number { return wantedLevel; },
    render: () => container,
    setWantedLevel: (level: number) => {
      wantedLevel = Math.max(0, Math.min(cfg.maxStars, level));
      updateStars();
    },
    get stars(): HTMLElement[] { return stars; },
  };
}
