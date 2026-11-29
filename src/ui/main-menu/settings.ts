// <GAME-UI-MAIN-MENU-R005>
// Transition from main menu to settings

import { createTransition, TransitionState } from './transition.ts';

/**
 * Transitions the menu system from main menu to settings.
 */
export function transitionToSettings(
  transition: TransitionState,
  onSettingsOpen: () => void,
): void {
  transition.startTransition();
  onSettingsOpen();
  transition.completeTransition();
}
