// GAME-DEPLOY-AUTOMATION-R001 — One-click deploy
// GAME-DEPLOY-AUTOMATION-R002 — Build container
// GAME-DEPLOY-AUTOMATION-R003 — Push to registry
// GAME-DEPLOY-AUTOMATION-R004 — Provision infrastructure
// GAME-DEPLOY-AUTOMATION-R005 — Configure server settings
// GAME-DEPLOY-AUTOMATION-R006 — Deploy status tracking
// GAME-DEPLOY-AUTOMATION-R007 — Rollback deployment
// GAME-DEPLOY-AUTOMATION-R008 — Multi-region deploy
// GAME-DEPLOY-AUTOMATION-R009 — Deploy health check
// GAME-DEPLOY-AUTOMATION-R010 — Scale deploy count

// Backup submodules
export * from './backup/index.js';
// Cloud submodules
export * from './cloud/index.js';
// Game panel submodules
export * from './gamepanel/index.js';
// Logging submodules
export * from './logging/index.js';
// Metrics submodules
export * from './metrics/index.js';
// Self-host submodules
export * from './selfhost/index.js';
// Templates submodules
export * from './templates/index.js';
// Update submodules
export * from './update/index.js';

// Core exports
export { DeployCoordinator } from './deploy.js';
export { ContainerBuilder, type BuildResult } from './build.js';
export { ImagePusher, type PushResult } from './push.js';
export { InfrastructureProvisioner, type ProvisionResult } from './provision.js';
export { DeployConfigManager, type DeployConfig } from './config.js';
export { DeployStatusTracker, type DeployStatus } from './status.js';
export { DeployRollbackManager, type RollbackEntry } from './rollback.js';
export { MultiRegionDeployer, type RegionDeployConfig, type RegionDeployResult } from './multi-region.js';
export { HealthChecker, type HealthCheckResult } from './healthcheck.js';
export { ScaleDeploy, type ScaleResult } from './scale-deploy.js';
