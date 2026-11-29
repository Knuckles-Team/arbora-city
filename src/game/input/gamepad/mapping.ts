// GAME-INPUT-GAMEPAD-R002 — Map gamepad buttons to actions

import { type ActionMapping } from '../../input/mapping.js';

/** Default gamepad button bindings (Xbox-style layout). */
export const DEFAULT_GAMEPAD_BUTTON_BINDINGS: ReadonlyMap<string, ActionMapping> = new Map([
  ['gamepadA', { actionId: 'gamepadA', key: 0, source: 'gamepadButton', label: 'A / Cross', priority: 1 }],
  ['gamepadB', { actionId: 'gamepadB', key: 1, source: 'gamepadButton', label: 'B / Circle', priority: 1 }],
  ['gamepadX', { actionId: 'gamepadX', key: 2, source: 'gamepadButton', label: 'X / Square', priority: 1 }],
  ['gamepadY', { actionId: 'gamepadY', key: 3, source: 'gamepadButton', label: 'Y / Triangle', priority: 1 }],
  ['gamepadLB', { actionId: 'gamepadLB', key: 4, source: 'gamepadButton', label: 'Left Bumper', priority: 1 }],
  ['gamepadRB', { actionId: 'gamepadRB', key: 5, source: 'gamepadButton', label: 'Right Bumper', priority: 1 }],
  ['gamepadLS', { actionId: 'gamepadLS', key: 6, source: 'gamepadButton', label: 'Left Stick Click', priority: 1 }],
  ['gamepadRS', { actionId: 'gamepadRS', key: 7, source: 'gamepadButton', label: 'Right Stick Click', priority: 1 }],
  ['gamepadSelect', { actionId: 'gamepadSelect', key: 8, source: 'gamepadButton', label: 'Select / Share', priority: 1 }],
  ['gamepadStart', { actionId: 'gamepadStart', key: 9, source: 'gamepadButton', label: 'Start / Options', priority: 2 }],
  ['gamepadUp', { actionId: 'gamepadUp', key: 12, source: 'gamepadButton', label: 'D-Pad Up', priority: 1 }],
  ['gamepadDown', { actionId: 'gamepadDown', key: 13, source: 'gamepadButton', label: 'D-Pad Down', priority: 1 }],
  ['gamepadLeft', { actionId: 'gamepadLeft', key: 14, source: 'gamepadButton', label: 'D-Pad Left', priority: 1 }],
  ['gamepadRight', { actionId: 'gamepadRight', key: 15, source: 'gamepadButton', label: 'D-Pad Right', priority: 1 }],
]);

/** Default gamepad axis (stick) bindings. */
export const DEFAULT_GAMEPAD_AXIS_BINDINGS: ReadonlyMap<string, ActionMapping> = new Map([
  ['leftStickX', { actionId: 'leftStickX', key: 'axis0', source: 'gamepadAxis', label: 'Left Stick X', priority: 1 }],
  ['leftStickY', { actionId: 'leftStickY', key: 'axis1', source: 'gamepadAxis', label: 'Left Stick Y', priority: 1 }],
  ['rightStickX', { actionId: 'rightStickX', key: 'axis2', source: 'gamepadAxis', label: 'Right Stick X', priority: 1 }],
  ['rightStickY', { actionId: 'rightStickY', key: 'axis3', source: 'gamepadAxis', label: 'Right Stick Y', priority: 1 }],
]);

/** Gamepad button mapping class. */
export class GamepadButtonMapping {
  private readonly bindings: Map<string, ActionMapping> = new Map();

  constructor(bindings?: Iterable<[string, ActionMapping]>) {
    if (bindings) {
      for (const [id, binding] of bindings) {
        this.bindings.set(id, binding);
      }
    } else {
      for (const [id, binding] of DEFAULT_GAMEPAD_BUTTON_BINDINGS) {
        this.bindings.set(id, { ...binding });
      }
    }
  }

  /** Get the mapping for an action by id. */
  get(actionId: string): ActionMapping | undefined {
    return this.bindings.get(actionId);
  }

  /** Find which button index an action maps to. */
  findButtonIndex(actionId: string): number | undefined {
    const mapping = this.bindings.get(actionId);
    if (mapping && typeof mapping.key === 'number') {
      return mapping.key;
    }
    return undefined;
  }

  /** Find which axis an action maps to. */
  findAxisIndex(actionId: string): number | undefined {
    const mapping = this.bindings.get(actionId);
    if (mapping && typeof mapping.key === 'string' && mapping.key.startsWith('axis')) {
      return parseInt(mapping.key.substring(4), 10);
    }
    return undefined;
  }

  /** Set a button binding. */
  set(actionId: string, index: number, label?: string): void {
    this.bindings.set(actionId, {
      actionId,
      key: index,
      source: 'gamepadButton',
      label: label || `Button ${index}`,
      priority: 1,
    });
  }

  /** Remove a binding. */
  remove(actionId: string): void {
    this.bindings.delete(actionId);
  }

  /** Get all action ids. */
  getActionIds(): readonly string[] {
    return Array.from(this.bindings.keys());
  }

  /** Check if a button index is mapped to any action. */
  isButtonMapped(buttonIndex: number): boolean {
    return Array.from(this.bindings.values()).some((b) => typeof b.key === 'number' && b.key === buttonIndex);
  }
}
