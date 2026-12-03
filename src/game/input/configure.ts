// CITY-AVATAR-R013 — Configure input bindings

import { InputMapping, type ActionMapping } from './mapping.js';

/** Input configuration with custom bindings. */
export interface InputConfiguration {
  /** Override key bindings. Empty map means use defaults. */
  bindings: Record<string, ActionMapping>;
  /** Mouse sensitivity (pixels per degree). Default: 0.002. */
  mouseSensitivity: number;
  /** Enable or disable mouse input. */
  mouseEnabled: boolean;
  /** Enable or disable keyboard input. */
  keyboardEnabled: boolean;
  /** Scroll sensitivity. */
  scrollSensitivity: number;
}

/** Default input configuration. */
export const DEFAULT_INPUT_CONFIG: InputConfiguration = {
  bindings: {},
  mouseSensitivity: 0.002,
  mouseEnabled: true,
  keyboardEnabled: true,
  scrollSensitivity: 1,
};

/** Create a new input configuration with optional overrides. */
export function createInputConfiguration(overrides?: Partial<InputConfiguration>): InputConfiguration {
  return {
    mouseSensitivity: overrides?.mouseSensitivity ?? DEFAULT_INPUT_CONFIG.mouseSensitivity,
    mouseEnabled: overrides?.mouseEnabled ?? DEFAULT_INPUT_CONFIG.mouseEnabled,
    keyboardEnabled: overrides?.keyboardEnabled ?? DEFAULT_INPUT_CONFIG.keyboardEnabled,
    scrollSensitivity: overrides?.scrollSensitivity ?? DEFAULT_INPUT_CONFIG.scrollSensitivity,
    bindings: { ...overrides?.bindings },
  };
}

/** Apply a new binding to an input configuration. */
export function configureBinding(config: InputConfiguration, actionId: string, mapping: ActionMapping): void {
  config.bindings[actionId] = mapping;
}

/** Remove a binding from an input configuration. */
export function removeBinding(config: InputConfiguration, actionId: string): void {
  delete config.bindings[actionId];
}

/** Build an InputMapping from an input configuration. */
export function buildInputMapping(config: InputConfiguration): InputMapping {
  const mapping = new InputMapping();
  for (const [actionId, binding] of Object.entries(config.bindings)) {
    mapping.set(actionId, binding);
  }
  return mapping;
}

/** Get the mouse sensitivity from configuration. */
export function getMouseSensitivity(config: InputConfiguration): number {
  return config.mouseSensitivity;
}

/** Serialize configuration to JSON for persistence. */
export function serializeConfiguration(config: InputConfiguration): string {
  return JSON.stringify(config);
}

/** Deserialize a JSON configuration string. */
export function deserializeConfiguration(json: string): InputConfiguration {
  try {
    const parsed = JSON.parse(json);
    return createInputConfiguration(parsed);
  } catch {
    return createInputConfiguration();
  }
}
