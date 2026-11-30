// <SPEC-ID>-R001
// Scale architecture — mesh, sharding, routing, sync, failover, scaling, and bus.

export { Mesh } from './mesh.ts';
export type { MeshCallbacks } from './mesh.ts';
export { ShardAllocator } from './shard.ts';
export type { ShardConfig, ShardRegion } from './shard.ts';
export { PlayerRouter } from './route.ts';
export type { RoutingResult } from './route.ts';
export { StateSync } from './sync.ts';
export type { SyncEvent, SyncResult } from './sync.ts';
export { CrossShardHandler } from './cross-shard.ts';
export type { CrossShardTransfer } from './cross-shard.ts';
export { NpcDistributor } from './npc-distribute.ts';
export type { NpcDistributionResult } from './npc-distribute.ts';
export { AiPlayerDistributor } from './ai-distribute.ts';
export type { AiDistributionResult } from './ai-distribute.ts';
export { HumanPlayerDistributor } from './human-distribute.ts';
export type { HumanDistributionResult } from './human-distribute.ts';
export { MeshMonitor } from './monitor.ts';
export type { HealthCheck } from './monitor.ts';
export { MeshFailover } from './failover.ts';
export type { FailoverResult } from './failover.ts';
export { DynamicScaler } from './dynamic.ts';
export type { ScaleEvent } from './dynamic.ts';
export { Bus } from './bus.ts';
export type { PublishOptions } from './bus.ts';
export * from './types.ts';
