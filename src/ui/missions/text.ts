// <GAME-UI-R004>
// Mission text overlay — displays the current objective at the top center

import { createOverlay, showOverlay, hideOverlay, createText } from '../dom.ts';

export interface MissionTextState {
  render: () => HTMLElement;
  setObjective: (text: string) => void;
  clearObjective: () => void;
  show: () => void;
  hide: () => void;
}

export function createMissionText(): MissionTextState {
  const overlay = createOverlay('mission-text');
  overlay.style.position = 'absolute';
  overlay.style.top = '10px';
  overlay.style.left = '50%';
  overlay.style.transform = 'translateX(-50%)';
  overlay.style.zIndex = '100';
  overlay.style.display = 'none';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';

  const textEl = createText('', ['mission-objective-text']);
  textEl.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
  textEl.style.color = '#ffffff';
  textEl.style.padding = '8px 16px';
  textEl.style.fontSize = '16px';
  textEl.style.borderRadius = '4px';
  textEl.style.maxWidth = '600px';
  textEl.style.textAlign = 'center';

  overlay.appendChild(textEl);
  document.body.appendChild(overlay);

  let currentObjective = '';

  return {
    render: () => overlay,
    setObjective: (text: string) => {
      currentObjective = text;
      textEl.textContent = text;
      showOverlay(overlay);
    },
    clearObjective: () => {
      currentObjective = '';
      textEl.textContent = '';
      hideOverlay(overlay);
    },
    show: () => showOverlay(overlay),
    hide: () => hideOverlay(overlay),
  };
}
