// GAME-ANIMATIONS-WEAPON-R007 — Sync weapon fire animation with muzzle flash

import { type AnimationEventListener } from '../core/event.js';

/**
 * Sync muzzle flash with fire animation.
 * Registers the default muzzle flash event handler.
 * @param onMuzzleFlash — callback for muzzle flash rendering
 * @returns unsubscribe function
 */
export function syncMuzzleFlash(
  onMuzzleFlash: (frame: number) => void,
): () => void {
  const listener: AnimationEventListener = (eventName, frame, _data) => {
    if (eventName === 'muzzle_flash') {
      onMuzzleFlash(frame);
    }
  };
  if (_onEvent) {
    _onEvent(listener);
  }

  // Return cleanup function
  return () => {
    if (_offEvent) {
      _offEvent(listener);
    }
  };
}

/**
 * Manually trigger a muzzle flash at a given frame.
 * @param frame — normalized frame position
 */
export function triggerMuzzleFlash(frame: number): void {
  if (_muzzleFlashCallback) {
    _muzzleFlashCallback(frame);
  }
}

/** Internal callback for muzzle flash events. */
const _muzzleFlashCallback: ((frame: number) => void) | null = null;

/** Hook for core event system registration. */
let _onEvent: ((listener: AnimationEventListener) => void) | null = null;
let _offEvent: ((listener: AnimationEventListener) => void) | null = null;

/**
 * Hook the sync module into the core event system.
 * Must be called once during engine initialization.
 * @param onEventFn — core register listener function
 * @param offEventFn — core unregister listener function
 */
export function hookCore(
  onEventFn: (listener: AnimationEventListener) => void,
  offEventFn: (listener: AnimationEventListener) => void,
): void {
  _onEvent = onEventFn;
  _offEvent = offEventFn;
}
