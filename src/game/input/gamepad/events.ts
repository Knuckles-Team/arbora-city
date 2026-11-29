// GAME-INPUT-GAMEPAD-R007 — Gamepad connection events

import { type ConnectedGamepad, detectGamepads } from './detect.js';

/** Represents a gamepad connection or disconnection event. */
export interface GamepadConnectionEvent {
  /** Type of event. */
  type: 'connected' | 'disconnected';
  /** The gamepad involved in the event. */
  gamepad: ConnectedGamepad;
  /** Total connected gamepads after the event. */
  totalConnected: number;
  /** Timestamp. */
  timestamp: number;
}

/** Handler function for gamepad connection events. */
export type GamepadConnectionHandler = (event: GamepadConnectionEvent) => void;

/** Tracks gamepad connection state and dispatches events. */
export class GamepadConnectionTracker {
  private handlers: Set<GamepadConnectionHandler> = new Set();
  private knownGamepads: Set<number> = new Set();

  /** Register a connection event handler. */
  on(handler: GamepadConnectionHandler): void {
    this.handlers.add(handler);
  }

  /** Unregister a connection event handler. */
  off(handler: GamepadConnectionHandler): void {
    this.handlers.delete(handler);
  }

  /** Clear all handlers. */
  clear(): void {
    this.handlers.clear();
    this.knownGamepads.clear();
  }

  /** Check if a handler is registered. */
  has(handler: GamepadConnectionHandler): boolean {
    return this.handlers.has(handler);
  }

  /** Scan for new or disconnected gamepads and dispatch events. */
  scan(): GamepadConnectionEvent[] {
    const events: GamepadConnectionEvent[] = [];
    const currentGamepads = detectGamepads();
    const currentIndices = new Set(currentGamepads.map((gp) => gp.index));

    // Detect new connections
    for (const gp of currentGamepads) {
      if (!this.knownGamepads.has(gp.index)) {
        const event: GamepadConnectionEvent = {
          type: 'connected',
          gamepad: gp,
          totalConnected: currentGamepads.length,
          timestamp: performance.now(),
        };
        events.push(event);
        this.handlers.forEach((h) => h(event));
        this.knownGamepads.add(gp.index);
      }
    }

    // Detect disconnections
    for (const knownIndex of this.knownGamepads) {
      if (!currentIndices.has(knownIndex)) {
        this.knownGamepads.delete(knownIndex);
        // Create a minimal event for the disconnected gamepad.
        const event: GamepadConnectionEvent = {
          type: 'disconnected',
          gamepad: { index: knownIndex, id: `Unknown Gamepad ${knownIndex}`, axisCount: 0, buttonCount: 0, connected: false },
          totalConnected: currentGamepads.length,
          timestamp: performance.now(),
        };
        events.push(event);
        this.handlers.forEach((h) => h(event));
      }
    }

    return events;
  }

  /** Get the number of registered handlers. */
  getHandlerCount(): number {
    return this.handlers.size;
  }
}
