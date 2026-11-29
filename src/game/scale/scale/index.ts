// <SPEC-ID>-R001
// Scale architecture — mesh, sharding, routing, sync, failover, scaling, and bus.

export { Mesh } from './mesh';
export type { MeshCallbacks } from './mesh';
export { ShardAllocator } from './shard';
export type { ShardConfig, ShardRegion } from './shard';
export { PlayerRouter } from './route';
export type { RoutingResult } from './route';
export { StateSync } from './sync';
export type { SyncEvent, SyncResult } from './sync';
export { CrossShardHandler } from './cross-shard';
export type { CrossShardTransfer } from './cross-shard';
export { NpcDistributor } from './npc-distribute';
export type { NpcDistributionResult } from './npc-distribute';
export { AiPlayerDistributor } from './ai-distribute';
export type { AiDistributionResult } from './ai-distribute';
export { HumanPlayerDistributor } from './human-distribute';
export type { HumanDistributionResult } from './human-distribute';
export { MeshMonitor } from './monitor';
export type { HealthCheck } from './monitor';
export { MeshFailover } from './failover';
export type { FailoverResult } from './failover';
export { DynamicScaler } from './dynamic';
export type { ScaleEvent } from './dynamic';
export { Bus } from './bus';
export type { PublishOptions } from './bus';
export * from './types';
