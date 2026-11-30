// <GAME-UI-SETTINGS-VIDEO-R001>
// <GAME-UI-SETTINGS-VIDEO-R002>
// <GAME-UI-SETTINGS-VIDEO-R003>
// <GAME-UI-SETTINGS-VIDEO-R004>
// <GAME-UI-SETTINGS-VIDEO-R005>
// Video resolution selection module

import { createSelect, createSettingControl } from '../../dom.ts';

export interface Resolution {
  width: number;
  height: number;
  label: string;
}

export interface ResolutionState {
  selected: Resolution;
  available: Resolution[];
  onSelect: ((resolution: Resolution) => void) | undefined;
}

export const AVAILABLE_RESOLUTIONS: Resolution[] = [
  { width: 1920, height: 1080, label: '1920x1080 (1080p)' },
  { width: 1280, height: 720, label: '1280x720 (720p)' },
  { width: 2560, height: 1440, label: '2560x1440 (1440p)' },
  { width: 3840, height: 2160, label: '3840x2160 (4K)' },
  { width: 1366, height: 768, label: '1366x768' },
  { width: 1600, height: 900, label: '1600x900' },
  { width: 800, height: 600, label: '800x600' },
];

/**
 * Finds the best matching resolution for the current display.
 */
export function findBestResolution(): Resolution {
  if (typeof window !== 'undefined' && window.screen) {
    const nativeRes = {
      width: window.screen.width,
      height: window.screen.height,
    };
    // Find the closest resolution that is no larger than the native display
    for (const res of AVAILABLE_RESOLUTIONS) {
      if (res.width <= nativeRes.width && res.height <= nativeRes.height) {
        return res;
      }
    }
  }
  // Fallback: 1080p
  return AVAILABLE_RESOLUTIONS[0];
}

/**
 * Creates a resolution selector control.
 */
export function createResolutionSelector(initial: Resolution = findBestResolution()): ResolutionState {
  let selected = initial;

  const options = AVAILABLE_RESOLUTIONS.map((r) => ({
    value: `${r.width}x${r.height}`,
    label: r.label,
  }));

  const select = createSelect(options, `${initial.width}x${initial.height}`, 'resolution');
  select.className = 'ui-select ui-select-resolution';
  select.style.color = '#ffffff';
  select.style.backgroundColor = '#1f2937';

  select.addEventListener('change', () => {
    const value = select.value; // "1920x1080"
    const [w, h] = value.split('x').map(Number);
    selected = { width: w, height: h, label: value };
    selected.label = AVAILABLE_RESOLUTIONS.find((r) => r.width === w && r.height === h)?.label ?? value;
  });

  return {
    get selected(): Resolution { return selected; },
    get available(): Resolution[] { return AVAILABLE_RESOLUTIONS; },
    get onSelect(): ((r: Resolution) => void) | undefined { return undefined; },
  };
}
