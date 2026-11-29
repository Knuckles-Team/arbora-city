// GAME-DEPLOY-CLOUD-R001 — Connect to a cloud provider
// GAME-DEPLOY-CLOUD-R002 — Create a cloud instance
// GAME-DEPLOY-CLOUD-R003 — Install game server
// GAME-DEPLOY-CLOUD-R004 — Auto-scale cloud instances
// GAME-DEPLOY-CLOUD-R005 — Destroy cloud instance
// GAME-DEPLOY-CLOUD-R006 — Monitor cloud costs
// GAME-DEPLOY-CLOUD-R007 — Cloud region selection
// GAME-DEPLOY-CLOUD-R008 — Cloud health monitoring

export { CloudConnector, type CloudProviderConfig, type CloudConnection } from './connect.js';
export { CloudInstanceCreator, type CreateInstanceConfig } from './create.js';
export { CloudServerInstaller } from './install.js';
export { CloudAutoScaler, type ScaleConfig } from './autoscale.js';
export { CloudInstanceDestroyer } from './destroy.js';
export { CloudCostMonitor, type CostReport } from './costs.js';
export { CloudRegionSelector, type CloudRegion, type RegionInfo } from './region.js';
export { CloudHealthMonitor, type InstanceHealth } from './monitor.js';
