// GAME-CAMERA-R002 — Third-person view mode

import { setViewMode } from './transition.js';
import { ViewMode } from '../../types/index.js';

/**
 * Switch the camera to third-person view.
 * The camera trails behind the player character.
 */
export function enableThirdPersonView(): void {
  setViewMode(ViewMode.ThirdPerson);
}
