// GAME-ITEMS-STACK-DISPLAY-R002 — Position stack number on item icon
// spec: GAME-ITEMS-STACK-DISPLAY-R002

import { type StackDisplay } from '../types.js';

export interface StackPositionResult {
  x: number;
  y: number;
  fontSize: number;
  color: string;
  anchor: 'top-right' | 'bottom-right' | 'center';
}

/**
 * Calculate the display position for a stack count on an item icon.
 * Positions the count text in the bottom-right corner of the icon.
 */
export function calculatePosition(
  iconWidth: number,
  iconHeight: number,
  iconOffsetX: number,
  iconOffsetY: number,
  stackCount: number,
): StackPositionResult {
  const fontSize = stackCount >= 1000 ? 10 : stackCount >= 100 ? 12 : 14;
  const padding = 2;

  // Position in the bottom-right corner
  const x = iconOffsetX + iconWidth - padding;
  const y = iconOffsetY + iconHeight - padding;

  return {
    x,
    y,
    fontSize,
    color: shouldWarn(stackCount) ? '#FF4444' : '#FFFFFF',
    anchor: 'bottom-right',
  };
}

/** Check if the stack count warrants a warning (overflow or large). */
export function shouldWarn(stackCount: number, maxStack: number = 999): boolean {
  return stackCount >= maxStack * 0.8 || stackCount > maxStack;
}

/** Format a stack count for display, using abbreviations for large numbers. */
export function formatStackCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
}

/** Build a complete stack display configuration. */
export function buildStackDisplay(
  itemId: string,
  quantity: number,
  iconWidth: number,
  iconHeight: number,
  offsetX: number,
  offsetY: number,
): StackDisplay {
  const pos = calculatePosition(iconWidth, iconHeight, offsetX, offsetY, quantity);
  return {
    itemId,
    quantity,
    position: pos,
    overflowWarning: shouldWarn(quantity),
    fontSize: pos.fontSize,
    color: pos.color,
  };
}
