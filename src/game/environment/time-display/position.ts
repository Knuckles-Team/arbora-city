// GAME-ENVIRONMENT-TIME-DISPLAY-R003 — Clock placement on minimap

import { type ClockPosition } from '../types';

/**
 * Clock position preset options on the minimap.
 */
export type ClockPlacement = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'custom';

/**
 * Clock position controller.
 */
export class ClockPositionController {
  private position: ClockPosition;
  private placement: ClockPlacement;

  constructor() {
    this.placement = 'top-right';
    this.position = { x: 200, y: 20, fontSize: 14, visible: true };
    this.applyPlacement('top-right');
  }

  /** Set the clock placement preset. */
  setPlacement(placement: ClockPlacement): void {
    this.placement = placement;
    this.applyPlacement(placement);
  }

  /** Get the current placement. */
  getPlacement(): ClockPlacement {
    return this.placement;
  }

  /** Set custom position. */
  setCustomPosition(x: number, y: number, fontSize: number): void {
    this.placement = 'custom';
    this.position.x = x;
    this.position.y = y;
    this.position.fontSize = fontSize;
  }

  /** Get the current position. */
  getPosition(): ClockPosition {
    return { ...this.position };
  }

  /** Toggle visibility. */
  toggleVisible(): void {
    this.position.visible = !this.position.visible;
  }

  private applyPlacement(placement: ClockPlacement): void {
    switch (placement) {
      case 'top-right':
        this.position.x = 200;
        this.position.y = 20;
        break;
      case 'top-left':
        this.position.x = 20;
        this.position.y = 20;
        break;
      case 'bottom-right':
        this.position.x = 200;
        this.position.y = 500;
        break;
      case 'bottom-left':
        this.position.x = 20;
        this.position.y = 500;
        break;
      case 'custom':
        break; // Keep existing custom values
    }
    this.position.visible = true;
  }
}

let controller: ClockPositionController | null = null;

/** Get or create the singleton clock position controller. */
export function getClockPositionController(): ClockPositionController {
  if (!controller) {
    controller = new ClockPositionController();
  }
  return controller;
}
