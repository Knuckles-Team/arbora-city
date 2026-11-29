// GAME-INPUT — Public API re-exports

export { InputMapping, ActionMapping, DEFAULT_KEY_BINDINGS, DEFAULT_MOUSE_BINDINGS } from './mapping.js';
export { InputState, KeyState, MouseState } from './state.js';
export {
  InputConfiguration,
  DEFAULT_INPUT_CONFIG,
  createInputConfiguration,
  configureBinding,
  removeBinding,
  buildInputMapping,
  getMouseSensitivity,
  serializeConfiguration,
  deserializeConfiguration,
} from './configure.js';
export { KeyPressResult, detectKey, isKeyPress, isKeyDown, isKeyUp, getPressDuration, anyKeyPress, allKeysDown, anyKeyDown } from './detect.js';
export { InputEvent, InputEventHandler, InputEventDispatcher } from './events.js';
export { resetInput, resetMapping, resetState, resetConfiguration, resetDispatcher } from './reset.js';
