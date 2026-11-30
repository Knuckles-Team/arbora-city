// GAME-MODES-DEFENSE — Defense game mode public API
// GAME-MODES-DEFENSE-R001 through GAME-MODES-DEFENSE-R006

export {
  startDefenseMatch,
  getDefenseState,
  getBase,
  resetDefense,
  type DefenseBase,
  type DefenseSettings,
  type DefenseMatchState,
} from './start.ts';

export {
  defineBase,
  getBasePosition,
  getBaseRadius,
  getBaseMaxHealth,
  isInsideBase,
} from './base.ts';

export {
  spawnWave,
  getSpawnedWaves,
  getWave,
  startWave,
  getNextWaveNumber,
  getCurrentWave,
  advanceWave,
  clearWaves,
  type EnemySpawn,
  type EnemyWave,
} from './wave.ts';

export {
  deployTurret,
  getDeployedTurrets,
  getTurretCount,
  canDeployAt,
  getTurret,
  damageTurret,
  clearTurrets,
  type DeployedTurret,
} from './turret.ts';

export {
  damageBase,
  getBaseHealth,
  getBaseHealthPercent,
  isBaseDestroyed,
  repairBase,
  getBaseState,
  resetBaseHealth,
} from './health.ts';

export {
  endDefenseMatch,
  checkEndCondition,
  getEndState,
  isMatchEnded,
  getEndReason,
  getWavesSurvived,
  resetEndState,
  type DefenseEndState,
} from './end.ts';
