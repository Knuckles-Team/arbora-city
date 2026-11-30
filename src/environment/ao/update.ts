// GAME-ENVIRONMENT-AO-R003 — AO per-frame update

import { getAOTypeController } from './type.ts';
import { setAOSTrength, getAOSTrength } from './strength.ts';

/**
 * State for AO frame update.
 */
interface AOFrameState {
  /** Whether AO was updated in the current frame. */
  updatedThisFrame: boolean;
  /** Frame number when last updated. */
  lastUpdateFrame: number;
  /** Accumulated screen-space blur passes applied. */
  blurPasses: number;
}

let frameState: AOFrameState = {
  updatedThisFrame: false,
  lastUpdateFrame: 0,
  blurPasses: 0,
};

/**
 * Increment the frame counter and reset per-frame state.
 * Call at the start of each render frame.
 */
export function beginFrame(frameNumber: number): void {
  frameState.updatedThisFrame = false;
  frameState.lastUpdateFrame = frameNumber;
  frameState.blurPasses = 0;
}

/**
 * Update AO for the current frame. Returns the updated config.
 * Applies screen-space blur based on the AO type.
 */
export function updateAOFrame(frameNumber: number): AOFrameState {
  beginFrame(frameNumber);

  const controller = getAOTypeController();
  const type = controller.getType();

  // Apply blur passes based on AO type
  if (type === 'screen-space') {
    frameState.blurPasses = 2;
    // Apply post-process blur by reducing effective strength slightly
    const baseStrength = getAOSTrength();
    const effectiveStrength = Math.max(0, baseStrength - 0.05);
    setAOSTrength(effectiveStrength);
  } else if (type === 'screen-space-hires') {
    frameState.blurPasses = 4;
    // Hires version uses sharper blur with more passes
    const baseStrength = getAOSTrength();
    const effectiveStrength = Math.max(0, baseStrength - 0.02);
    setAOSTrength(effectiveStrength);
  }

  frameState.updatedThisFrame = true;
  return { ...frameState };
}

/**
 * Check if AO was updated in the current frame.
 */
export function isUpdatedThisFrame(): boolean {
  return frameState.updatedThisFrame;
}
