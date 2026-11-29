// <GAME-UI-DEATH-R001>
// <GAME-UI-DEATH-R002>
// <GAME-UI-DEATH-R003>
// <GAME-UI-DEATH-R004>
// <GAME-UI-DEATH-R005>
// Death screen module public API

export { createDeathScreen, DeathScreenConfig, DeathScreenState } from './show.ts';
export { formatDeathStats, createDefaultDeathStats, DeathStats } from './stats.ts';
export { createRespawn } from './respawn.ts';
export { loadCheckpoint, createCheckpoint, Checkpoint, CheckpointResult } from './checkpoint.ts';
export { quitFromDeath } from './quit.ts';
