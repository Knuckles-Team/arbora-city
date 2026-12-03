// CITY-AVATAR-R019 — Read key state
// CITY-AVATAR-R019 — Read mouse state

/** Represents the current pressed state of a key. */
export interface KeyState {
  /** Whether the key is currently held down. */
  pressed: boolean;
  /** Whether the key was just pressed this frame (edge trigger). */
  justPressed: boolean;
  /** Whether the key was just released this frame (edge trigger). */
  justReleased: boolean;
  /** Timestamp of the last state change in ms. */
  changedAt: number;
}

/** Represents the current state of the mouse. */
export interface MouseState {
  /** Horizontal position in pixels. */
  x: number;
  /** Vertical position in pixels. */
  y: number;
  /** Delta x since last read. */
  deltaX: number;
  /** Delta y since last read. */
  deltaY: number;
  /** Button states: true if the button is currently held. */
  buttons: { [button: number]: boolean };
  /** Scroll wheel delta since last read. */
  scrollDelta: number;
}

/** Input state tracker for keys and mouse. */
export class InputState {
  private keys: Map<string, KeyState> = new Map();
  private mouseX: number = 0;
  private mouseY: number = 0;
  private mouseDeltaX: number = 0;
  private mouseDeltaY: number = 0;
  private mouseButtons: { [button: number]: boolean } = {};
  private scrollDelta: number = 0;

  /** Get the key state for a given key code. Returns a default released state if not yet tracked. */
  getKeyState(code: string): KeyState {
    let state = this.keys.get(code);
    if (!state) {
      state = { pressed: false, justPressed: false, justReleased: false, changedAt: performance.now() };
      this.keys.set(code, state);
    }
    return state;
  }

  /** Set the pressed state of a key. */
  setKeyPress(code: string, pressed: boolean): void {
    const state = this.getKeyState(code);
    const prev = state.pressed;
    state.pressed = pressed;
    state.justPressed = !prev && pressed;
    state.justReleased = prev && !pressed;
    if (state.justPressed || state.justReleased) {
      state.changedAt = performance.now();
    }
  }

  /** Clear edge-triggered flags after a frame. Call at the end of each game loop frame. */
  clearEdgeTriggers(): void {
    for (const state of this.keys.values()) {
      state.justPressed = false;
      state.justReleased = false;
    }
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.scrollDelta = 0;
  }

  // --- Mouse state ---

  /** Set the current mouse position. */
  setMousePosition(x: number, y: number): void {
    this.mouseX = x;
    this.mouseY = y;
  }

  /** Set the mouse delta since last read. */
  setMouseDelta(dx: number, dy: number): void {
    this.mouseDeltaX = dx;
    this.mouseDeltaY = dy;
  }

  /** Set the state of a mouse button. */
  setMouseButton(button: number, pressed: boolean): void {
    this.mouseButtons[button] = pressed;
  }

  /** Set the scroll wheel delta. */
  setScrollDelta(delta: number): void {
    this.scrollDelta = delta;
  }

  /** Get the current mouse state snapshot. */
  getMouseState(): MouseState {
    return {
      x: this.mouseX,
      y: this.mouseY,
      deltaX: this.mouseDeltaX,
      deltaY: this.mouseDeltaY,
      buttons: { ...this.mouseButtons },
      scrollDelta: this.scrollDelta,
    };
  }

  /** Get the mouse button state. */
  isMouseButtonPressed(button: number): boolean {
    return !!this.mouseButtons[button];
  }

  /** Get the current mouse position. */
  getMousePosition(): { x: number; y: number } {
    return { x: this.mouseX, y: this.mouseY };
  }

  /** Get all key states. */
  getAllKeyStates(): ReadonlyMap<string, KeyState> {
    return this.keys;
  }

  /** Check if any key with the given source type is pressed. */
  isAnyKeyActive(sources: Array<'keyboard' | 'mouseButton' | 'gamepadButton'>): boolean {
    if (sources.includes('keyboard')) {
      for (const state of this.keys.values()) {
        if (state.pressed) return true;
      }
    }
    if (sources.includes('mouseButton')) {
      for (const pressed of Object.values(this.mouseButtons)) {
        if (pressed) return true;
      }
    }
    return false;
  }

  /** Reset all state to defaults. */
  reset(): void {
    this.keys.clear();
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.mouseButtons = {};
    this.scrollDelta = 0;
  }
}
