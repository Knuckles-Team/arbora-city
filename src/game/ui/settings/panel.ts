// <CITY-HUD-R025>
// Settings panel with volume slider and mute toggle

import {
  createOverlay,
  showOverlay,
  hideOverlay,
  createButton,
  createHeading,
  createSlider,
  createToggle,
  createSettingControl,
} from '../dom.js';

export interface SettingsPanelConfig {
  volumeLabel: string;
  muteLabel: string;
  closeLabel: string;
  initialVolume: number;
  muted: boolean;
  onVolumeChange?: (value: number) => void;
  onMuteToggle?: (muted: boolean) => void;
}

export interface SettingsPanelState {
  render: () => HTMLElement;
  onVolumeChange: (fn: (value: number) => void) => void;
  onMuteToggle: (fn: (muted: boolean) => void) => void;
  show: () => void;
  hide: () => void;
}

const DEFAULT_CONFIG: SettingsPanelConfig = {
  volumeLabel: 'Volume',
  muteLabel: 'Mute',
  closeLabel: 'Close',
  initialVolume: 80,
  muted: false,
};

export function createSettingsPanel(config: Partial<SettingsPanelConfig> = {}): SettingsPanelState {
  const cfg: SettingsPanelConfig = { ...DEFAULT_CONFIG, ...config };
  let volume = cfg.initialVolume;
  let muted = cfg.muted;

  const overlay = createOverlay('settings-panel');
  overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
  overlay.style.gap = '24px';

  const title = createHeading(2, 'Settings');
  title.style.color = '#ffffff';
  title.style.marginBottom = '20px';
  overlay.appendChild(title);

  // Volume slider
  const volumeSlider = createSlider(0, 100, 1, volume, 'volume');
  const volumeControl = createSettingControl(cfg.volumeLabel, volumeSlider);
  volumeControl.style.color = '#ffffff';
  overlay.appendChild(volumeControl);

  // Mute toggle
  const muteToggle = createToggle('mute', muted);
  const muteControl = createSettingControl(cfg.muteLabel, muteToggle);
  muteControl.style.color = '#ffffff';
  overlay.appendChild(muteControl);

  // Close button
  const closeBtn = createButton(cfg.closeLabel);
  closeBtn.style.width = '150px';
  closeBtn.style.padding = '10px 20px';
  closeBtn.style.fontSize = '16px';
  closeBtn.addEventListener('click', () => {
    hideOverlay(overlay);
  });
  overlay.appendChild(closeBtn);

  document.body.appendChild(overlay);

  volumeSlider.addEventListener('input', () => {
    volume = parseInt(volumeSlider.value, 10);
    cfg.onVolumeChange?.(volume);
  });

  muteToggle.addEventListener('change', () => {
    muted = muteToggle.checked;
    cfg.onMuteToggle?.(muted);
  });

  return {
    render: () => overlay,
    onVolumeChange: (fn: (value: number) => void) => {
      volumeSlider.addEventListener('input', () => {
        volume = parseInt(volumeSlider.value, 10);
        fn(volume);
      });
    },
    onMuteToggle: (fn: (muted: boolean) => void) => {
      muteToggle.addEventListener('change', () => {
        muted = muteToggle.checked;
        fn(muted);
      });
    },
    show: () => showOverlay(overlay),
    hide: () => hideOverlay(overlay),
  };
}
