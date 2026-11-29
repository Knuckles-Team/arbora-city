// <GAME-UI-VICTORY-R001>
// <GAME-UI-VICTORY-R002>
// <GAME-UI-VICTORY-R003>
// <GAME-UI-VICTORY-R004>
// <GAME-UI-VICTORY-R005>
// Replay option module

export interface ReplayConfig {
  enabled: boolean;
  label: string;
  cooldownMs?: number;
}

export interface ReplayState {
  enabled: boolean;
  cooldownRemaining: number;
  canReplay: () => boolean;
  startCooldown: () => void;
}

const DEFAULT_CONFIG: ReplayConfig = {
  enabled: true,
  label: 'Play Again',
  cooldownMs: 0,
};

/**
 * Manages the replay button state, including optional cooldown.
 */
export function createReplay(config: Partial<ReplayConfig> = {}): ReplayState {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  let cooldownRemaining = 0;

  return {
    enabled: cfg.enabled,
    get cooldownRemaining(): number { return cooldownRemaining; },

    /**
     * Checks if replay can be triggered (button not on cooldown).
     */
    canReplay: (): boolean => {
      return cfg.enabled && cooldownRemaining <= 0;
    },

    /**
     * Starts a cooldown period after replay is triggered.
     */
    startCooldown: () => {
      if (cfg.cooldownMs && cfg.cooldownMs > 0) {
        cooldownRemaining = cfg.cooldownMs;
        // Simulate cooldown decrement (in real usage, this would use a timer)
        const decrement = () => {
          cooldownRemaining = Math.max(0, cooldownRemaining - 100);
          if (cooldownRemaining > 0) {
            setTimeout(decrement, 100);
          }
        };
        decrement();
      }
    },
  };
}
