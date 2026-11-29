// GAME-SETTINGS-VIDEO/R001..R008 — Re-exports for video settings
// GAME-SETTINGS-AUDIO/R001..R008 — Re-exports for audio settings

export * from './video/index.js';
export * from './audio/index.js';
// Both subsystems share one storage backend; setStorage is the same injection point.
export { setStorage } from './video/index.js';
