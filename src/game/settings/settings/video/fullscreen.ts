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

/**
 * The browser-side half of fullscreen, injected by the host. The module
 * keeps the setting pure: it records the intent and notifies listeners,
 * and never touches the DOM — a caller wires the real Fullscreen API to
 * it (CITY-ARCH-R013: game rules under `src/game/` are headless).
 */
export interface FullscreenBrowser {
  requestFullscreen(): Promise<void> | void;
  exitFullscreen(): Promise<void> | void;
}

let browser: FullscreenBrowser | null = null;

/** Inject the browser-side half. Called once by the embed/UI layer. */
export function setFullscreenBrowser(b: FullscreenBrowser | null): void {
  browser = b;
}

/** Toggle fullscreen mode on or off. */
export function toggleFullscreen(force?: boolean): boolean {
  const next = force !== undefined ? force : !state.enabled;

  // Attempt real browser fullscreen when a browser half is wired in.
  if (next) {
    try {
      browser?.requestFullscreen();
    } catch {
      // Silently fail — the setting still reflects the user's intent
    }
  } else {
    try {
      browser?.exitFullscreen();
    } catch {
      // Silently fail — the setting still reflects the user's intent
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
