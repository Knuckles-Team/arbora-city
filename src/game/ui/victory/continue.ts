// <GAME-UI-VICTORY-R001>
// <GAME-UI-VICTORY-R002>
// <GAME-UI-VICTORY-R003>
// <GAME-UI-VICTORY-R004>
// <GAME-UI-VICTORY-R005>
// Continue option module — continue to next mission or back to map

export interface ContinueConfig {
  enabled: boolean;
  label: string;
}

export interface ContinueState {
  enabled: boolean;
  onContinue: (() => void) | undefined;
  setOnContinue: (cb: () => void) => void;
}

const DEFAULT_CONFIG: ContinueConfig = {
  enabled: true,
  label: 'Continue',
};

/**
 * Manages the "continue" option on the victory screen.
 */
export function createContinueOption(config: Partial<ContinueConfig> = {}): ContinueState {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  let handler: (() => void) | undefined;

  return {
    enabled: cfg.enabled,
    get onContinue(): (() => void) | undefined { return handler; },

    /**
     * Sets the callback for when the player chooses to continue.
     */
    setOnContinue: (cb: () => void) => {
      handler = cb;
    },
  };
}
