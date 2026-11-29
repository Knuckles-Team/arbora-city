// <GAME-UI-PAUSE-MENU-R002>
// Resume game from pause state

export interface ResumeState {
  isPaused: boolean;
  resume: () => void;
}

/**
 * Manages game resume state.
 */
export function createResume(): ResumeState {
  let isPaused = false;

  return {
    get isPaused(): boolean { return isPaused; },
    resume: (): void => {
      isPaused = false;
    },
  };
}
