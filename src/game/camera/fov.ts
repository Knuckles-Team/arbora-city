// CITY-AVATAR-R015 — Field of view adjustment

/** Internal FOV state. */
interface FovState {
  value: number; // degrees, typically 60–120
  target: number;
  onChange: ((value: number) => void) | null;
}

const state: FovState = {
  value: 75,
  target: 75,
  onChange: null,
};

/** Set the camera field of view in degrees. Returns the applied value. */
export function setFov(degrees: number): number {
  state.target = Math.max(30, Math.min(120, degrees));
  state.value = state.target;
  state.onChange?.(state.value);
  return state.value;
}

/** Get the current field of view. */
export function getFov(): number {
  return state.value;
}

/** Lerp the FOV toward the target over time. Call from the render loop. */
export function updateFov(deltaSeconds: number, speed: number = 4): void {
  const diff = state.target - state.value;
  if (Math.abs(diff) < 0.1) {
    state.value = state.target;
    return;
  }
  state.value += diff * Math.min(1, deltaSeconds * speed);
  state.onChange?.(state.value);
}

/** Register a callback fired when FOV changes. */
export function onFovChange(callback: (value: number) => void): void {
  state.onChange = callback;
}
