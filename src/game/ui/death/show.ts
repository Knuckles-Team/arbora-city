// <GAME-UI-DEATH-R001>
// Show death screen

import { createOverlay, showOverlay, hideOverlay, createButton, createHeading, createText } from '../dom.js';

export interface DeathScreenConfig {
  title: string;
  respawnLabel: string;
  checkpointLabel: string;
  quitLabel: string;
  onRespawn: () => void;
  onCheckpoint: () => void;
  onQuit: () => void;
}

export interface DeathScreenState {
  render: () => HTMLElement;
  show: () => void;
  hide: () => void;
  onRespawn: () => void;
  onCheckpoint: () => void;
  onQuit: () => void;
}

const DEFAULT_CONFIG: DeathScreenConfig = {
  title: 'You Died',
  respawnLabel: 'Respawn',
  checkpointLabel: 'Load Checkpoint',
  quitLabel: 'Quit to Menu',
  onRespawn: () => {},
  onCheckpoint: () => {},
  onQuit: () => {},
};

export function createDeathScreen(config: Partial<DeathScreenConfig> = {}): DeathScreenState {
  const cfg: DeathScreenConfig = { ...DEFAULT_CONFIG, ...config };

  const overlay = createOverlay('death-screen');
  overlay.style.backgroundColor = 'rgba(80, 0, 0, 0.85)';
  overlay.style.gap = '16px';

  const title = createHeading(1, cfg.title);
  title.style.color = '#ff4444';
  title.style.marginBottom = '20px';
  overlay.appendChild(title);

  const respawnBtn = createButton(cfg.respawnLabel);
  respawnBtn.style.width = '200px';
  respawnBtn.style.padding = '10px 20px';
  respawnBtn.style.fontSize = '16px';
  respawnBtn.addEventListener('click', () => cfg.onRespawn());
  overlay.appendChild(respawnBtn);

  const checkpointBtn = createButton(cfg.checkpointLabel);
  checkpointBtn.style.width = '200px';
  checkpointBtn.style.padding = '10px 20px';
  checkpointBtn.style.fontSize = '16px';
  checkpointBtn.addEventListener('click', () => cfg.onCheckpoint());
  overlay.appendChild(checkpointBtn);

  const quitBtn = createButton(cfg.quitLabel);
  quitBtn.style.width = '200px';
  quitBtn.style.padding = '10px 20px';
  quitBtn.style.fontSize = '16px';
  quitBtn.addEventListener('click', () => cfg.onQuit());
  overlay.appendChild(quitBtn);

  const tip = createText('You can respawn, load a checkpoint, or return to the main menu.', ['death-tip']);
  tip.style.color = '#cccccc';
  tip.style.fontSize = '14px';
  tip.style.maxWidth = '300px';
  tip.style.textAlign = 'center';
  tip.style.marginTop = '20px';
  overlay.appendChild(tip);

  document.body.appendChild(overlay);

  return {
    render: () => overlay,
    show: () => showOverlay(overlay),
    hide: () => hideOverlay(overlay),
    onRespawn: cfg.onRespawn,
    onCheckpoint: cfg.onCheckpoint,
    onQuit: cfg.onQuit,
  };
}
