// GAME-WEAPONS-TURRETS — Public API

export {
  TURRET_DEFINITIONS,
  createTurretInstance,
  getTurretDefinitions,
  getTurretDefinition,
  deployTurret,
  aimTurret as deployAimTurret,
  fireTurret,
  pickupTurret,
  removeTurret,
  getDeployedTurret,
  getAllDeployedTurrets,
  type TurretDeployState,
} from './deploy.js';
export { aimTurret, getTarget } from './aim.js';
export { fireTurretAttack } from './fire.js';
export { pickUpTurret, removeDeployedTurret, isTurretDeployed } from './pickup.js';
export { remove, deployed } from './remove.js';
