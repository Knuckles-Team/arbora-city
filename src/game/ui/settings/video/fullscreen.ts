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
          if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
          } else if (document.documentElement.webkitRequestFullscreen) {
            await document.documentElement.webkitRequestFullscreen();
          } else if ((document as any).body.msRequestFullscreen) {
            (document.body as any).msRequestFullscreen();
          }
          enabled = true;
        } else {
          // Exit fullscreen
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if ((document as any).webkitExitFullscreen) {
            (document as any).webkitExitFullscreen();
          } else if ((document as any).msExitFullscreen) {
            (document as any).msExitFullscreen();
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
