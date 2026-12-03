// CITY-AVATAR-R010.2 — Third-person view mode

import { setViewMode } from './transition.js';
import { ViewMode } from './view-mode.js';

/**
 * Switch the camera to third-person view.
 * The camera trails behind the player character.
 */
export function enableThirdPersonView(): void {
  setViewMode(ViewMode.ThirdPerson);
}
