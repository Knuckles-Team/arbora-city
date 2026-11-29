// GAME-DEPLOY-SELFHOST-R001 — Generate Docker Compose file
// GAME-DEPLOY-SELFHOST-R002 — Deploy self-hosted server
// GAME-DEPLOY-SELFHOST-R003 — Stop self-hosted server
// GAME-DEPLOY-SELFHOST-R004 — Update self-hosted server
// GAME-DEPLOY-SELFHOST-R005 — Configure self-hosted server
// GAME-DEPLOY-SELFHOST-R006 — Self-host health check
// GAME-DEPLOY-SELFHOST-R007 — Self-host log viewer
// GAME-DEPLOY-SELFHOST-R008 — Self-host backup

export { DockerComposeGenerator, type ComposeConfig } from './compose.js';
export { SelfHostStarter } from './start.js';
export { SelfHostStopper } from './stop.js';
export { SelfHostUpdater } from './update.js';
export { SelfHostConfigManager, type SelfHostConfig } from './config.js';
export { SelfHostHealthChecker, type HealthStatus } from './health.js';
export { SelfHostLogViewer, type SelfHostLogEntry } from './logs.js';
export { SelfHostBackupManager } from './backup.js';
