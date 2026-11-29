// GAME-INPUT-GAMEPAD-R006 — Configure gamepad bindings

import { type ActionMapping } from '../../input/mapping.js';
import { GamepadButtonMapping } from './mapping.js';

/** Gamepad configuration with custom bindings. */
export interface GamepadConfiguration {
  /** Button bindings. */
  buttonBindings: Record<string, ActionMapping>;
  /** Axis bindings (stick and trigger mappings). */
  axisBindings: Record<string, ActionMapping>;
  /** Analog dead zone threshold (0.0 to 1.0). */
  analogDeadZone: number;
  /** Enable or disable gamepad input. */
  gamepadEnabled: boolean;
  /** Maximum gamepad index to support (default: 4). */
  maxGamepads: number;
}

/** Default gamepad configuration. */
export const DEFAULT_GAMEPAD_CONFIG: GamepadConfiguration = {
  buttonBindings: {},
  axisBindings: {},
  analogDeadZone: 0.15,
  gamepadEnabled: true,
  maxGamepads: 4,
};

/** Create a new gamepad configuration with optional overrides. */
export function createGamepadConfiguration(overrides?: Partial<GamepadConfiguration>): GamepadConfiguration {
  return {
    analogDeadZone: overrides?.analogDeadZone ?? DEFAULT_GAMEPAD_CONFIG.analogDeadZone,
    gamepadEnabled: overrides?.gamepadEnabled ?? DEFAULT_GAMEPAD_CONFIG.gamepadEnabled,
    maxGamepads: overrides?.maxGamepads ?? DEFAULT_GAMEPAD_CONFIG.maxGamepads,
    buttonBindings: { ...overrides?.buttonBindings },
    axisBindings: { ...overrides?.axisBindings },
  };
}

/** Build a GamepadButtonMapping from configuration. */
export function buildGamepadButtonMapping(config: GamepadConfiguration): GamepadButtonMapping {
  const mapping = new GamepadButtonMapping();
  for (const [actionId, binding] of Object.entries(config.buttonBindings)) {
    if (typeof binding.key === 'number') mapping.set(actionId, binding.key, binding.label);
  }
  return mapping;
}

/** Set a custom gamepad button binding. */
export function configureGamepadBinding(config: GamepadConfiguration, actionId: string, buttonIndex: number): void {
  config.buttonBindings[actionId] = {
    actionId,
    key: buttonIndex,
    source: 'gamepadButton',
    label: `Button ${buttonIndex}`,
    priority: 1,
  };
}

/** Set a custom gamepad axis binding. */
export function configureGamepadAxis(config: GamepadConfiguration, actionId: string, axisIndex: number): void {
  config.axisBindings[actionId] = {
    actionId,
    key: `axis${axisIndex}`,
    source: 'gamepadAxis',
    label: `Axis ${axisIndex}`,
    priority: 1,
  };
}

/** Serialize gamepad configuration to JSON. */
export function serializeGamepadConfig(config: GamepadConfiguration): string {
  return JSON.stringify(config);
}

/** Deserialize a JSON gamepad configuration string. */
export function deserializeGamepadConfig(json: string): GamepadConfiguration {
  try {
    const parsed = JSON.parse(json);
    return createGamepadConfiguration(parsed);
  } catch {
    return createGamepadConfiguration();
  }
}
