// GAME-INPUT-GAMEPAD — Public API re-exports

export { ConnectedGamepad, detectGamepads, hasConnectedGamepad, isGamepadConnected, getGamepadCount } from './detect.js';
export { GamepadButtonMapping, DEFAULT_GAMEPAD_BUTTON_BINDINGS, DEFAULT_GAMEPAD_AXIS_BINDINGS } from './mapping.js';
export { AnalogStickState, DEFAULT_ANALOG_DEAD_ZONE, readAnalogStick, readStickPair, isStickActive, getStickDirection } from './analog.js';
export { TriggerState, TRIGGER_FULL_THRESHOLD, readTrigger, readTriggers, calculateTriggerDelta, isTriggerPartial } from './triggers.js';
export { VibrationEffect, DEFAULT_VIBRATION, IMPACT_VIBRATION, ENGINE_RUMBLE, triggerVibration, triggerSimpleVibration, clearVibration } from './vibrate.js';
export {
  GamepadConfiguration,
  DEFAULT_GAMEPAD_CONFIG,
  createGamepadConfiguration,
  buildGamepadButtonMapping,
  configureGamepadBinding,
  configureGamepadAxis,
  serializeGamepadConfig,
  deserializeGamepadConfig,
} from './configure.js';
export { GamepadConnectionEvent, GamepadConnectionHandler, GamepadConnectionTracker } from './events.js';
export { InputMode, DisableResult, disableGamepadWhenKeyboardActive, shouldDisableGamepad } from './disable.js';
