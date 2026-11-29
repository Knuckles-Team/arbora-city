// GAME-CAMERA-R001 — First-person view mode

import { setViewMode } from './transition.js';
import { ViewMode } from '../../types/index.js';

/**
 * Switch the camera to first-person view.
 * This is the default view mode for FPS gameplay.
 */
export function enableFirstPersonView(): void {
  setViewMode(ViewMode.FirstPerson);
}
