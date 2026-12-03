// CITY-AVATAR-R010.2 — First-person view mode

import { setViewMode } from './transition.js';
import { ViewMode } from './view-mode.js';

/**
 * Switch the camera to first-person view.
 * This is the default view mode for FPS gameplay.
 */
export function enableFirstPersonView(): void {
  setViewMode(ViewMode.FirstPerson);
}
