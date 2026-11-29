// <GAME-UI-LOADING-R004>
// Transition from loading screen to game

export interface LoadingTransitionConfig {
  onComplete: () => void;
}

export interface LoadingTransitionState {
  isInTransition: boolean;
  startTransition: () => void;
  completeTransition: () => void;
}

/**
 * Manages the transition from loading screen to active game.
 */
export function createLoadingTransition(config: Partial<LoadingTransitionConfig> = {}): LoadingTransitionState {
  let transitioning = false;
  const cfg: LoadingTransitionConfig = {
    onComplete: config.onComplete ?? (() => {}),
  };

  return {
    get isInTransition(): boolean { return transitioning; },
    startTransition: (): void => {
      transitioning = true;
    },
    completeTransition: (): void => {
      transitioning = false;
      cfg.onComplete();
    },
  };
}
