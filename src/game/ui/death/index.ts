// <GAME-UI-DEATH-R001>
// <GAME-UI-DEATH-R002>
// <GAME-UI-DEATH-R003>
// <GAME-UI-DEATH-R004>
// <GAME-UI-DEATH-R005>
// Death screen module public API

export { createDeathScreen, type DeathScreenConfig, type DeathScreenState } from './show.js';
export { formatDeathStats, createDefaultDeathStats, type DeathStats } from './stats.js';
export { createRespawn } from './respawn.js';
export { loadCheckpoint, createCheckpoint, type Checkpoint, type CheckpointResult } from './checkpoint.js';
export { quitFromDeath } from './quit.js';
