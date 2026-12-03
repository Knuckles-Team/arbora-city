// CITY-PACKAGE-R006.2 — Generate Docker Compose file
// CITY-PACKAGE-R006.2 — Deploy self-hosted server
// CITY-PACKAGE-R006.2 — Stop self-hosted server
// CITY-PACKAGE-R006.2 — Update self-hosted server
// CITY-PACKAGE-R006.2 — Configure self-hosted server
// CITY-PACKAGE-R006.4 — Self-host health check
// CITY-ONLINE-R009.4 — Self-host backup

export { DockerComposeGenerator, type ComposeConfig } from './compose.js';
export { SelfHostStarter } from './start.js';
export { SelfHostStopper } from './stop.js';
export { SelfHostUpdater } from './update.js';
export { SelfHostConfigManager, type SelfHostConfig } from './config.js';
export { SelfHostHealthChecker, type HealthStatus } from './health.js';
export { SelfHostLogViewer, type SelfHostLogEntry } from './logs.js';
export { SelfHostBackupManager } from './backup.js';
