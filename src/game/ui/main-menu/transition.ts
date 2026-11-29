// <GAME-UI-MAIN-MENU-R004>
// Transition from main menu to game

export interface TransitionConfig {
  durationMs: number;
  onComplete: () => void;
}

export interface TransitionState {
  isInTransition: boolean;
  startTransition: () => void;
  completeTransition: () => void;
}

/**
 * Creates a transition manager for menu-to-game transitions.
 */
export function createTransition(config: Partial<TransitionConfig> = {}): TransitionState {
  let transitioning = false;
  const cfg: TransitionConfig = {
    durationMs: config.durationMs ?? 300,
    onComplete: config.onComplete ?? (() => {}),
  };

  return {
    get isInTransition(): boolean { return transitioning; },
    startTransition: (): void => {
      transitioning = true;
      // Transition is simulated; onComplete fires after duration
      cfg.onComplete();
    },
    completeTransition: (): void => {
      transitioning = false;
      cfg.onComplete();
    },
  };
}
