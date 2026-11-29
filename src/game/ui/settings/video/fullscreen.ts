// <GAME-UI-SETTINGS-VIDEO-R001>
// <GAME-UI-SETTINGS-VIDEO-R002>
// <GAME-UI-SETTINGS-VIDEO-R003>
// <GAME-UI-SETTINGS-VIDEO-R004>
// <GAME-UI-SETTINGS-VIDEO-R005>
// Fullscreen toggle module

export interface FullscreenState {
  enabled: boolean;
  toggle: () => Promise<boolean>;
  onToggle: (() => void) | undefined;
}

/** Vendor-prefixed fullscreen entry points that lib.dom does not declare. */
interface VendorFullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
}

/** Vendor-prefixed fullscreen exit points that lib.dom does not declare. */
interface VendorFullscreenDocument extends Document {
  webkitExitFullscreen?: () => Promise<void> | void;
  msExitFullscreen?: () => Promise<void> | void;
}

/**
 * Manages fullscreen mode toggle.
 */
export function createFullscreenToggle(initialEnabled: boolean = false): FullscreenState {
  let enabled = initialEnabled;

  return {
    get enabled(): boolean { return enabled; },

    /**
     * Toggles fullscreen mode using the Fullscreen API.
     * Returns true if fullscreen was entered or exited successfully.
     */
    toggle: async (): Promise<boolean> => {
      const originalResult = enabled;
      try {
        if (!enabled) {
          // Enter fullscreen
          const root: VendorFullscreenElement = document.documentElement;
          if (root.requestFullscreen) {
            await root.requestFullscreen();
          } else if (root.webkitRequestFullscreen) {
            await root.webkitRequestFullscreen();
          } else if (root.msRequestFullscreen) {
            await root.msRequestFullscreen();
          }
          enabled = true;
        } else {
          // Exit fullscreen
          const doc: VendorFullscreenDocument = document;
          if (doc.exitFullscreen) {
            await doc.exitFullscreen();
          } else if (doc.webkitExitFullscreen) {
            await doc.webkitExitFullscreen();
          } else if (doc.msExitFullscreen) {
            await doc.msExitFullscreen();
          }
          enabled = false;
        }
        return true;
      } catch {
        enabled = originalResult;
        return false;
      }
    },

    get onToggle(): (() => void) | undefined { return undefined; },
  };
}
