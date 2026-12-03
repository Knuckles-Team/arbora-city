// CITY-AVATAR-R013 — Reset input bindings

import { InputMapping, DEFAULT_KEY_BINDINGS, DEFAULT_MOUSE_BINDINGS } from './mapping.js';
import { InputState } from './state.js';
import { type InputConfiguration, DEFAULT_INPUT_CONFIG } from './configure.js';
import { InputEventDispatcher } from './events.js';

/** Reset all input systems to their default state. */
export function resetInput(
  mapping: InputMapping,
  state: InputState,
  config: InputConfiguration,
  dispatcher: InputEventDispatcher,
): void {
  resetMapping(mapping);
  resetState(state);
  resetConfiguration(config);
  resetDispatcher(dispatcher);
}

/** Reset the input mapping to defaults. */
export function resetMapping(mapping: InputMapping): void {
  mapping.getActionIds().forEach((actionId) => {
    mapping.remove(actionId);
  });
  for (const [id, binding] of DEFAULT_KEY_BINDINGS) {
    mapping.set(id, { ...binding });
  }
  for (const [id, binding] of DEFAULT_MOUSE_BINDINGS) {
    mapping.set(id, { ...binding });
  }
}

/** Reset the input state. */
export function resetState(state: InputState): void {
  state.reset();
}

/** Reset the input configuration to defaults. */
export function resetConfiguration(config: InputConfiguration): void {
  config.bindings = {};
  config.mouseSensitivity = DEFAULT_INPUT_CONFIG.mouseSensitivity;
  config.mouseEnabled = DEFAULT_INPUT_CONFIG.mouseEnabled;
  config.keyboardEnabled = DEFAULT_INPUT_CONFIG.keyboardEnabled;
  config.scrollSensitivity = DEFAULT_INPUT_CONFIG.scrollSensitivity;
}

/** Reset the event dispatcher. */
export function resetDispatcher(dispatcher: InputEventDispatcher): void {
  dispatcher.clear();
}
