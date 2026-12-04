// CITY-HUD-R024 — Fullscreen toggle

/** Internal fullscreen state. */
interface FullscreenState {
  enabled: boolean;
  onChange: ((enabled: boolean) => void) | null;
}

const state: FullscreenState = {
  enabled: false,
  onChange: null,
};

/** Toggle fullscreen mode on or off. */
export function toggleFullscreen(force?: boolean): boolean {
  const next = force !== undefined ? force : !state.enabled;

  // The browser request lives in the UI layer (src/game/ui/settings/video/fullscreen.ts).
  state.enabled = next;
  state.onChange?.(state.enabled);
  return state.enabled;
}

/** Set fullscreen mode directly. */
export function setFullscreen(enabled: boolean): boolean {
  return toggleFullscreen(enabled);
}

/** Get the current fullscreen state. */
export function isFullscreen(): boolean {
  return state.enabled;
}

/** Register a callback fired when fullscreen changes. */
export function onFullscreenChange(callback: (enabled: boolean) => void): void {
  state.onChange = callback;
}
