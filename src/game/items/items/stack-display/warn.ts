// GAME-ITEMS-STACK-DISPLAY-R003 — Warn when stack exceeds maximum
// spec: GAME-ITEMS-STACK-DISPLAY-R003

import { type StackDisplay } from '../types.js';

export interface OverflowWarning {
  itemId: string;
  currentQuantity: number;
  maxQuantity: number;
  warningLevel: 'none' | 'caution' | 'overflow';
  message: string;
  shown: boolean;
}

/**
 * Check if a stack is overflowing or near overflow.
 */
export function checkOverflow(
  itemId: string,
  currentQuantity: number,
  maxQuantity: number,
): OverflowWarning {
  if (currentQuantity <= maxQuantity * 0.8) {
    return {
      itemId,
      currentQuantity,
      maxQuantity,
      warningLevel: 'none',
      message: '',
      shown: false,
    };
  }

  if (currentQuantity > maxQuantity) {
    return {
      itemId,
      currentQuantity,
      maxQuantity,
      warningLevel: 'overflow',
      message: `Stack overflow: ${currentQuantity}/${maxQuantity} — excess items cannot be stored`,
      shown: true,
    };
  }

  return {
    itemId,
    currentQuantity,
    maxQuantity,
    warningLevel: 'caution',
    message: `Stack near limit: ${currentQuantity}/${maxQuantity}`,
    shown: true,
  };
}

/**
 * Clamp a quantity to the maximum stack size.
 */
export function clampStack(
  quantity: number,
  maxStack: number,
): { clamped: boolean; newQuantity: number } {
  if (quantity > maxStack) {
    return { clamped: true, newQuantity: maxStack };
  }
  return { clamped: false, newQuantity: quantity };
}

/**
 * Build a warning stack display that shows the overflow alert.
 */
export function buildWarningDisplay(
  itemId: string,
  quantity: number,
  maxStack: number,
  x: number,
  y: number,
): { display: StackDisplay; warning: OverflowWarning } {
  const warning = checkOverflow(itemId, quantity, maxStack);
  const display: StackDisplay = {
    itemId,
    quantity,
    position: { x, y },
    overflowWarning: warning.warningLevel !== 'none',
    fontSize: 14,
    color: warning.warningLevel === 'overflow' ? '#FF0000' : '#FFAA00',
  };
  return { display, warning };
}
