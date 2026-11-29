// <GAME-SAVE-VERSION-CHECK>-index
export {
  detectSaveVersion,
  detectVersionFromData,
  isSupportedVersion,
  hasUpgradePath,
  getUpgradePath,
} from './detect.js';

export { handleVersionMismatch } from './mismatch.js';

export { upgradeSaveVersion } from './upgrade.js';
