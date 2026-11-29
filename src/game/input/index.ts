// GAME-INPUT — Public API re-exports

export { InputMapping, type ActionMapping, DEFAULT_KEY_BINDINGS, DEFAULT_MOUSE_BINDINGS } from './mapping.js';
export { InputState, type KeyState, type MouseState } from './state.js';
export {
  type InputConfiguration,
  DEFAULT_INPUT_CONFIG,
  createInputConfiguration,
  configureBinding,
  removeBinding,
  buildInputMapping,
  getMouseSensitivity,
  serializeConfiguration,
  deserializeConfiguration,
} from './configure.js';
export { type KeyPressResult, detectKey, isKeyPress, isKeyDown, isKeyUp, getPressDuration, anyKeyPress, allKeysDown, anyKeyDown } from './detect.js';
export { type InputEvent, type InputEventHandler, InputEventDispatcher } from './events.js';
export { resetInput, resetMapping, resetState, resetConfiguration, resetDispatcher } from './reset.js';
