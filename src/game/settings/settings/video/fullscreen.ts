// GAME-SETTINGS-VIDEO-R003 — Fullscreen toggle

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

  // Attempt real browser fullscreen when available
  if (typeof document !== 'undefined' && 'requestFullscreen' in document.documentElement) {
    const element = document.documentElement as Element;
    if (next) {
      element.requestFullscreen().catch(() => {
        // Silently fail — the setting still reflects the user's intent
      });
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }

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
