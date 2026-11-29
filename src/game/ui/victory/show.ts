// <GAME-UI-VICTORY-R001>
// <GAME-UI-VICTORY-R002>
// <GAME-UI-VICTORY-R003>
// <GAME-UI-VICTORY-R004>
// <GAME-UI-VICTORY-R005>
// Victory screen show module

import { createOverlay, showOverlay, hideOverlay, createHeading, createButton, createText, createElement } from '../dom.ts';

export interface VictoryConfig {
  title?: string;
  subtitle?: string;
  replayLabel?: string;
  continueLabel?: string;
  backgroundOpacity?: number;
}

export interface VictoryState {
  overlay: HTMLElement;
  show: () => void;
  hide: () => void;
  setTitle: (title: string) => void;
}

const DEFAULT_CONFIG: VictoryConfig = {
  title: 'Victory',
  subtitle: 'Match Complete',
  replayLabel: 'Play Again',
  continueLabel: 'Continue',
  backgroundOpacity: 0.85,
};

/**
 * Creates the victory screen overlay.
 */
export function createVictoryScreen(config: Partial<VictoryConfig> = {}): VictoryState {
  const cfg = { ...DEFAULT_CONFIG, ...config };

  const overlay = createOverlay('victory-screen');
  overlay.style.backgroundColor = `rgba(0, 0, 0, ${cfg.backgroundOpacity})`;

  // Title
  const title = createHeading(1, cfg.title);
  title.style.color = '#ffd700';
  title.style.fontSize = '48px';
  title.style.fontWeight = 'bold';
  title.style.textShadow = '0 0 20px rgba(255, 215, 0, 0.5)';
  title.style.marginBottom = '16px';
  overlay.appendChild(title);

  // Subtitle
  const subtitle = createText(cfg.subtitle, ['victory-subtitle']);
  subtitle.style.color = '#ffffff';
  subtitle.style.fontSize = '20px';
  subtitle.style.marginBottom = '32px';
  overlay.appendChild(subtitle);

  // Replay button
  const replayBtn = createButton(cfg.replayLabel, 'victory-replay');
  replayBtn.style.width = '200px';
  replayBtn.style.padding = '12px 24px';
  replayBtn.style.fontSize = '18px';
  replayBtn.style.backgroundColor = '#22c55e';
  replayBtn.style.color = '#ffffff';
  replayBtn.style.border = 'none';
  replayBtn.style.borderRadius = '4px';
  replayBtn.style.marginBottom = '12px';
  replayBtn.style.cursor = 'pointer';
  overlay.appendChild(replayBtn);

  // Continue button
  const continueBtn = createButton(cfg.continueLabel, 'victory-continue');
  continueBtn.style.width = '200px';
  continueBtn.style.padding = '12px 24px';
  continueBtn.style.fontSize = '18px';
  continueBtn.style.backgroundColor = '#3b82f6';
  continueBtn.style.color = '#ffffff';
  continueBtn.style.border = 'none';
  continueBtn.style.borderRadius = '4px';
  continueBtn.style.cursor = 'pointer';
  overlay.appendChild(continueBtn);

  document.body.appendChild(overlay);

  return {
    overlay,
    show: () => showOverlay(overlay),
    hide: () => hideOverlay(overlay),
    setTitle: (title: string) => {
      overlay.querySelector('h1')!.textContent = title;
    },
  };
}
