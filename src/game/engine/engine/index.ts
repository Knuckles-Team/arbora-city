// GAME-PLATFORM — Public API for the engine platform module

export { bootstrap, bootstrapDefault } from './bootstrap.js';
export { loadModule, loadModulesInOrder } from './module-loader.js';
export { spawnSimulationWorker, createSimulationPort } from './threads.js';
export type { PortLike, SimulationPort, WorkerOptions, SpawnWorkerOptions } from './threads.js';
