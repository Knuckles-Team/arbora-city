// Ping display HUD subsystem public API
// GAME-HUD-PING-DISPLAY

export {
  setPingValue,
  getPingValue,
  createPingDisplayState,
  PingOptions,
} from './value.ts';
export {
  colorPingByQuality,
  getColorForPing,
  getPingLabel,
} from './color.ts';
export {
  getPingIcon,
  getIconForQuality,
  getColorForQuality,
} from './icon.ts';
