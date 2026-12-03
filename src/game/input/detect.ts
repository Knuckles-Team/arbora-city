// CITY-AVATAR-R019 — Detect key press

import { InputState, type KeyState } from './state.js';

/** Key detection result. */
export interface KeyPressResult {
  /** The key code that was detected. */
  code: string;
  /** Whether the key is currently held. */
  pressed: boolean;
  /** Whether the key was just pressed this frame. */
  justPressed: boolean;
  /** Whether the key was just released this frame. */
  justReleased: boolean;
  /** How long the key has been pressed in milliseconds (0 if not pressed). */
  duration: number;
  /** Timestamp of detection. */
  timestamp: number;
}

/** Detect key state from input state. */
export function detectKey(state: InputState, code: string): KeyPressResult {
  const keyState = state.getKeyState(code);
  const now = performance.now();
  return {
    code,
    pressed: keyState.pressed,
    justPressed: keyState.justPressed,
    justReleased: keyState.justReleased,
    duration: keyState.pressed ? now - keyState.changedAt : 0,
    timestamp: now,
  };
}

/** Check if a key was just pressed this frame. */
export function isKeyPress(keyState: KeyState): boolean {
  return keyState.justPressed;
}

/** Check if a key is currently held. */
export function isKeyDown(keyState: KeyState): boolean {
  return keyState.pressed;
}

/** Check if a key was just released. */
export function isKeyUp(keyState: KeyState): boolean {
  return keyState.justReleased;
}

/** Get the duration a key has been pressed. */
export function getPressDuration(keyState: KeyState, now: number): number {
  return keyState.pressed ? now - keyState.changedAt : 0;
}

/** Check if any of the given keys were just pressed. */
export function anyKeyPress(state: InputState, codes: string[]): boolean {
  return codes.some((code) => state.getKeyState(code).justPressed);
}

/** Check if all of the given keys are currently held. */
export function allKeysDown(state: InputState, codes: string[]): boolean {
  return codes.every((code) => state.getKeyState(code).pressed);
}

/** Check if any of the given keys are currently held. */
export function anyKeyDown(state: InputState, codes: string[]): boolean {
  return codes.some((code) => state.getKeyState(code).pressed);
}
