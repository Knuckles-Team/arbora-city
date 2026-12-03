// CITY-AVATAR-R019 — Handle input events

import { InputState } from './state.js';

/** Generic input event. */
export interface InputEvent {
  /** Type of the input event. */
  type: 'keydown' | 'keyup' | 'mousemove' | 'mousedown' | 'mouseup' | 'scroll' | 'pointerlockchange' | 'blur';
  /** The key code for keyboard events. */
  code?: string;
  /** Mouse X coordinate. */
  x?: number;
  /** Mouse Y coordinate. */
  y?: number;
  /** Mouse delta X. */
  deltaX?: number;
  /** Mouse delta Y. */
  deltaY?: number;
  /** Mouse button. */
  button?: number;
  /** Scroll delta. */
  scrollDelta?: number;
  /** Whether pointer lock changed. */
  locked?: boolean;
  /** Timestamp of the event. */
  timestamp: number;
}

/** Handler function for input events. */
export type InputEventHandler = (event: InputEvent) => void;

/** Input event dispatcher. */
export class InputEventDispatcher {
  private handlers: Set<InputEventHandler> = new Set();
  private state: InputState;

  constructor(state: InputState) {
    this.state = state;
  }

  /** Register an event handler. */
  on(handler: InputEventHandler): void {
    this.handlers.add(handler);
  }

  /** Unregister an event handler. */
  off(handler: InputEventHandler): void {
    this.handlers.delete(handler);
  }

  /** Clear all event handlers. */
  clear(): void {
    this.handlers.clear();
  }

  /** Check if a handler is registered. */
  has(handler: InputEventHandler): boolean {
    return this.handlers.has(handler);
  }

  /** Dispatch an input event to all registered handlers. */
  dispatch(event: InputEvent): void {
    for (const handler of this.handlers) {
      try {
        handler(event);
      } catch (err) {
        // Silently swallow errors to prevent one handler from breaking others.
        console.warn('Input event handler error:', err);
      }
    }
  }

  /** Dispatch a keydown event. */
  onKeyDown(code: string): void {
    this.state.setKeyPress(code, true);
    this.dispatch({ type: 'keydown', code, timestamp: performance.now() });
  }

  /** Dispatch a keyup event. */
  onKeyUp(code: string): void {
    this.state.setKeyPress(code, false);
    this.dispatch({ type: 'keyup', code, timestamp: performance.now() });
  }

  /** Dispatch a mouse move event. */
  onMouseMove(x: number, y: number, deltaX: number, deltaY: number): void {
    this.state.setMousePosition(x, y);
    this.state.setMouseDelta(deltaX, deltaY);
    this.dispatch({ type: 'mousemove', x, y, deltaX, deltaY, timestamp: performance.now() });
  }

  /** Dispatch a mouse down event. */
  onMouseDown(button: number): void {
    this.state.setMouseButton(button, true);
    this.dispatch({ type: 'mousedown', button, timestamp: performance.now() });
  }

  /** Dispatch a mouse up event. */
  onMouseUp(button: number): void {
    this.state.setMouseButton(button, false);
    this.dispatch({ type: 'mouseup', button, timestamp: performance.now() });
  }

  /** Dispatch a scroll event. */
  onScroll(delta: number): void {
    this.state.setScrollDelta(delta);
    this.dispatch({ type: 'scroll', scrollDelta: delta, timestamp: performance.now() });
  }

  /** Dispatch a pointer lock change event. */
  onPointerLockChange(locked: boolean): void {
    this.dispatch({ type: 'pointerlockchange', locked, timestamp: performance.now() });
  }

  /** Dispatch a blur event (focus lost). */
  onBlur(): void {
    // Release all keys on blur.
    for (const [code, state] of this.state.getAllKeyStates()) {
      if (state.pressed) {
        this.state.setKeyPress(code, false);
      }
    }
    this.dispatch({ type: 'blur', timestamp: performance.now() });
  }

  /** Get the number of registered handlers. */
  getHandlerCount(): number {
    return this.handlers.size;
  }
}
