// spec: GAME-SCALE-ARCHITECTURE-R001
// spec: GAME-SCALE-ARCHITECTURE-R002
// spec: GAME-SCALE-ARCHITECTURE-R003
// spec: GAME-SCALE-ARCHITECTURE-R004
// spec: GAME-SCALE-ARCHITECTURE-R005
// spec: GAME-SCALE-ARCHITECTURE-R006
// spec: GAME-SCALE-ARCHITECTURE-R007
// spec: GAME-SCALE-ARCHITECTURE-R008
// spec: GAME-SCALE-ARCHITECTURE-R009
// spec: GAME-SCALE-ARCHITECTURE-R010
// spec: GAME-SCALE-ARCHITECTURE-R011
// spec: GAME-SCALE-ARCHITECTURE-R012
// spec: GAME-SCALE-AI-PLAYERS-R001
// spec: GAME-SCALE-AI-PLAYERS-R002
// spec: GAME-SCALE-AI-PLAYERS-R003
// spec: GAME-SCALE-AI-PLAYERS-R004
// spec: GAME-SCALE-AI-PLAYERS-R005
// spec: GAME-SCALE-AI-PLAYERS-R006
// spec: GAME-SCALE-AI-PLAYERS-R007
// spec: GAME-SCALE-AI-PLAYERS-R008
// spec: GAME-SCALE-AI-PLAYERS-R009
// spec: GAME-SCALE-AI-PLAYERS-R010
// spec: GAME-SCALE-AI-PLAYERS-R011
// spec: GAME-SCALE-AI-PLAYERS-R012
// spec: GAME-SCALE-AI-PLAYERS-R013
// spec: GAME-SCALE-AI-PLAYERS-R014
// spec: GAME-SCALE-AI-PLAYERS-R015
// spec: GAME-SCALE-HUMAN-PLAYERS-R001
// spec: GAME-SCALE-HUMAN-PLAYERS-R002
// spec: GAME-SCALE-HUMAN-PLAYERS-R003
// spec: GAME-SCALE-HUMAN-PLAYERS-R004
// spec: GAME-SCALE-HUMAN-PLAYERS-R005
// spec: GAME-SCALE-HUMAN-PLAYERS-R006
// spec: GAME-SCALE-HUMAN-PLAYERS-R007
// spec: GAME-SCALE-HUMAN-PLAYERS-R008
// spec: GAME-SCALE-HUMAN-PLAYERS-R009
// spec: GAME-SCALE-HUMAN-PLAYERS-R010
// spec: GAME-SCALE-HUMAN-PLAYERS-R011
// spec: GAME-SCALE-HUMAN-PLAYERS-R012
// spec: GAME-SCALE-BUS-R001
// spec: GAME-SCALE-BUS-R002
// spec: GAME-SCALE-BUS-R003
// spec: GAME-SCALE-BUS-R004
// spec: GAME-SCALE-BUS-R005
// spec: GAME-SCALE-BUS-R006
// spec: GAME-SCALE-BUS-R007
// spec: GAME-SCALE-BUS-R008
// spec: GAME-SCALE-BUS-R009
// spec: GAME-SCALE-BUS-R010
// spec: GAME-SCALE-MONITORING-R001
// spec: GAME-SCALE-MONITORING-R002
// spec: GAME-SCALE-MONITORING-R003
// spec: GAME-SCALE-MONITORING-R004
// spec: GAME-SCALE-MONITORING-R005
// spec: GAME-SCALE-MONITORING-R006
// spec: GAME-SCALE-MONITORING-R007
// spec: GAME-SCALE-MONITORING-R008
// spec: GAME-SCALE-MONITORING-R009
// spec: GAME-SCALE-MONITORING-R010
import { describe, it, expect } from 'vitest';
import {
  ShardId, ServerId, PlayerId, AiPlayerId, MessageId, Topic,
  MetricName,
  ShardStatus, PlayerStatus, AlertSeverity,
  ServerNode, MeshConfig,
  ShardRegion, Shard,
  PlayerPosition, HumanPlayerState, PlayerInventory, PlayerItem, PlayerStats,
  AiRole, AiAction, AiVehicleType, AiBehaviorProfile, AiPlayerState,
  NpcState,
  BusMessage, TopicSubscription,
  CpuMetrics, MemoryMetrics, NetworkMetrics, PlayerCountMetrics, BusMetrics,
  ServerHealth, Alert, ScalingTrigger,
  GameState,
} from '../../src/scale/types.ts';

describe('Scale Types', () => {
  it('ShardStatus enum has all variants', () => {
    expect(ShardStatus.ACTIVE).toBe('ACTIVE');
    expect(ShardStatus.DRAINING).toBe('DRAINING');
    expect(ShardStatus.OFFLINE).toBe('OFFLINE');
    expect(ShardStatus.HEALTHY).toBe('HEALTHY');
  });

  it('PlayerStatus enum has all variants', () => {
    expect(PlayerStatus.CONNECTED).toBe('CONNECTED');
    expect(PlayerStatus.DISCONNECTED).toBe('DISCONNECTED');
    expect(PlayerStatus.BANNED).toBe('BANNED');
    expect(PlayerStatus.KICKED).toBe('KICKED');
    expect(PlayerStatus.DEAD).toBe('DEAD');
  });

  it('AlertSeverity enum has all variants', () => {
    expect(AlertSeverity.INFO).toBe('INFO');
    expect(AlertSeverity.WARNING).toBe('WARNING');
    expect(AlertSeverity.CRITICAL).toBe('CRITICAL');
  });

  it('AiRole enum has all variants', () => {
    expect(AiRole.CIVILIAN).toBe('CIVILIAN');
    expect(AiRole.POLICE).toBe('POLICE');
    expect(AiRole.MISSION).toBe('MISSION');
    expect(AiRole.SOCIAL).toBe('SOCIAL');
  });

  it('AiAction enum has all variants', () => {
    expect(AiAction.MOVE).toBe('MOVE');
    expect(AiAction.COMBAT).toBe('COMBAT');
    expect(AiAction.DRIVE).toBe('DRIVE');
    expect(AiAction.FLY).toBe('FLY');
    expect(AiAction.INTERACT).toBe('INTERACT');
    expect(AiAction.MISSION).toBe('MISSION');
    expect(AiAction.SOCIAL).toBe('SOCIAL');
    expect(AiAction.IDLE).toBe('IDLE');
  });

  it('AiVehicleType enum has all variants', () => {
    expect(AiVehicleType.NONE).toBe('NONE');
    expect(AiVehicleType.CAR).toBe('CAR');
    expect(AiVehicleType.BOAT).toBe('BOAT');
    expect(AiVehicleType.HELICOPTER).toBe('HELICOPTER');
  });

  it('ServerNode has required fields', () => {
    const node: ServerNode = {
      id: 'srv-1',
      shardId: 'shard-1',
      status: ShardStatus.ACTIVE,
      address: '192.168.1.1:8080',
      capacity: 100,
      playerCount: 50,
      aiPlayerCount: 10,
      addedAt: Date.now(),
      lastHeartbeat: Date.now(),
    };
    expect(node.id).toBe('srv-1');
    expect(node.shardId).toBe('shard-1');
    expect(node.status).toBe(ShardStatus.ACTIVE);
  });

  it('MeshConfig has required fields', () => {
    const config: MeshConfig = {
      maxShards: 16,
      maxPlayersPerShard: 256,
      maxAiPlayersPerShard: 1000,
      maxServerNodes: 8,
      shardCount: 4,
    };
    expect(config.maxShards).toBe(16);
    expect(config.maxPlayersPerShard).toBe(256);
  });

  it('ShardRegion has bounding box fields', () => {
    const region: ShardRegion = { minX: 0, minY: 0, maxX: 256, maxY: 256 };
    expect(region.minX).toBe(0);
    expect(region.maxX).toBe(256);
  });

  it('Shard has all required fields', () => {
    const shard: Shard = {
      id: 'shard-1',
      region: { minX: 0, minY: 0, maxX: 256, maxY: 256 },
      serverId: 'srv-1',
      status: ShardStatus.ACTIVE,
      humanPlayerIds: ['player-1'],
      aiPlayerIds: ['ai-1'],
      npcIds: ['npc-1'],
    };
    expect(shard.id).toBe('shard-1');
    expect(shard.humanPlayerIds).toHaveLength(1);
    expect(shard.aiPlayerIds).toHaveLength(1);
  });

  it('HumanPlayerState has required fields', () => {
    const player: HumanPlayerState = {
      playerId: 'player-1',
      shardId: 'shard-1',
      position: { x: 100, y: 200, z: 0 },
      status: PlayerStatus.CONNECTED,
      inventory: { items: [], maxSlots: 50 },
      stats: { kills: 0, deaths: 0, score: 0, playTimeSeconds: 0 },
      connectedAt: Date.now(),
    };
    expect(player.playerId).toBe('player-1');
    expect(player.status).toBe(PlayerStatus.CONNECTED);
  });

  it('PlayerInventory has items and maxSlots', () => {
    const inv: PlayerInventory = { items: [], maxSlots: 100 };
    expect(inv.maxSlots).toBe(100);
    expect(inv.items).toEqual([]);
  });

  it('PlayerItem has required fields', () => {
    const item: PlayerItem = { id: 'item-1', name: 'Sword', quantity: 1, durability: 100 };
    expect(item.name).toBe('Sword');
    expect(item.durability).toBe(100);
  });

  it('PlayerStats tracks kills/deaths/score', () => {
    const stats: PlayerStats = { kills: 10, deaths: 5, score: 500, playTimeSeconds: 3600 };
    expect(stats.kills).toBe(10);
    expect(stats.playTimeSeconds).toBe(3600);
  });

  it('AiBehaviorProfile has all fields', () => {
    const profile: AiBehaviorProfile = {
      aggression: 0.7,
      intelligence: 0.9,
      role: AiRole.POLICE,
      preferredVehicle: AiVehicleType.CAR,
      socialLevel: 0.3,
      missionAffinity: 0.8,
    };
    expect(profile.aggression).toBe(0.7);
    expect(profile.role).toBe(AiRole.POLICE);
  });

  it('AiPlayerState has all fields', () => {
    const state: AiPlayerState = {
      aiPlayerId: 'ai-1',
      shardId: 'shard-1',
      position: { x: 0, y: 0, z: 0 },
      role: AiRole.CIVILIAN,
      status: PlayerStatus.CONNECTED,
      profile: { aggression: 0.5, intelligence: 0.5, role: AiRole.CIVILIAN, preferredVehicle: AiVehicleType.NONE, socialLevel: 0.5, missionAffinity: 0.5 },
      currentAction: AiAction.IDLE,
      targetId: null,
      vehicleType: AiVehicleType.NONE,
      alive: true,
      spawnedAt: Date.now(),
      respawnTimer: 0,
    };
    expect(state.alive).toBe(true);
    expect(state.respawnTimer).toBe(0);
  });

  it('NpcState has required fields', () => {
    const npc: NpcState = {
      id: 'npc-1',
      shardId: 'shard-1',
      position: { x: 50, y: 50, z: 0 },
      isAlive: true,
      lastSeenAt: Date.now(),
    };
    expect(npc.isAlive).toBe(true);
  });

  it('BusMessage has all required fields', () => {
    const msg: BusMessage = {
      id: 'msg-1',
      topic: 'game.update',
      shardId: 'shard-1',
      sourceServerId: 'srv-1',
      payload: { data: 'test' },
      timestamp: Date.now(),
      sequenceNumber: 1,
      acknowledged: false,
      persisted: false,
    };
    expect(msg.topic).toBe('game.update');
    expect(msg.acknowledged).toBe(false);
  });

  it('TopicSubscription has handler and subId', () => {
    const sub: TopicSubscription = {
      topic: 'test',
      serverId: 'srv-1',
      handler: () => {},
      subId: 'sub-1',
    };
    expect(sub.subId).toBe('sub-1');
  });

  it('CpuMetrics has required fields', () => {
    const metrics: CpuMetrics = {
      serverId: 'srv-1',
      usagePercent: 75,
      loadAverage1m: 1.2,
      loadAverage5m: 1.5,
      loadAverage15m: 1.3,
      collectedAt: Date.now(),
    };
    expect(metrics.usagePercent).toBe(75);
  });

  it('MemoryMetrics has required fields', () => {
    const metrics: MemoryMetrics = {
      serverId: 'srv-1',
      usedBytes: 1073741824,
      totalBytes: 4294967296,
      usedPercent: 25,
      heapUsedBytes: 268435456,
      heapTotalBytes: 536870912,
      collectedAt: Date.now(),
    };
    expect(metrics.usedPercent).toBe(25);
  });

  it('NetworkMetrics has required fields', () => {
    const metrics: NetworkMetrics = {
      serverId: 'srv-1',
      bytesSent: 1024,
      bytesReceived: 2048,
      packetsDropped: 0,
      activeConnections: 50,
      collectedAt: Date.now(),
    };
    expect(metrics.packetsDropped).toBe(0);
  });

  it('PlayerCountMetrics counts human/ai/npc players', () => {
    const metrics: PlayerCountMetrics = {
      serverId: 'srv-1',
      humanPlayers: 100,
      aiPlayers: 500,
      npcs: 2000,
      collectedAt: Date.now(),
    };
    expect(metrics.humanPlayers).toBe(100);
    expect(metrics.aiPlayers).toBe(500);
  });

  it('BusMetrics tracks message counts', () => {
    const metrics: BusMetrics = {
      serverId: 'srv-1',
      messagesPublished: 1000,
      messagesReceived: 950,
      messagesPending: 5,
      topicsActive: 12,
      collectedAt: Date.now(),
    };
    expect(metrics.messagesPublished).toBe(1000);
  });

  it('ServerHealth has status', () => {
    const health: ServerHealth = {
      serverId: 'srv-1',
      shardId: 'shard-1',
      status: 'HEALTHY',
      cpuPercent: 50,
      memoryPercent: 60,
      playerCount: 100,
      uptimeSeconds: 86400,
      lastCheckedAt: Date.now(),
    };
    expect(health.status).toBe('HEALTHY');
    expect(health.uptimeSeconds).toBe(86400);
  });

  it('Alert has severity and threshold', () => {
    const alert: Alert = {
      id: 'alert-1',
      serverId: 'srv-1',
      metric: 'cpu',
      severity: AlertSeverity.WARNING,
      message: 'CPU usage high',
      threshold: 80,
      actualValue: 85,
      triggeredAt: Date.now(),
    };
    expect(alert.severity).toBe(AlertSeverity.WARNING);
    expect(alert.threshold).toBe(80);
  });

  it('ScalingTrigger has action direction', () => {
    const trigger: ScalingTrigger = {
      metric: 'player_count',
      value: 250,
      threshold: 200,
      action: 'SCALE_UP',
      timestamp: Date.now(),
    };
    expect(trigger.action).toBe('SCALE_UP');
  });

  it('GameState tracks counts', () => {
    const state: GameState = {
      shardCount: 4,
      serverNodeCount: 8,
      humanPlayerCount: 500,
      aiPlayerCount: 2000,
      tickCount: 10000,
      meshStatus: 'ACTIVE',
    };
    expect(state.shardCount).toBe(4);
    expect(state.meshStatus).toBe('ACTIVE');
  });

  // Type aliases test
  it('ShardId, ServerId, PlayerId, AiPlayerId, MessageId, Topic, MetricName are strings', () => {
    const shardId: ShardId = 'shard-1';
    const serverId: ServerId = 'srv-1';
    const playerId: PlayerId = 'player-1';
    const aiPlayerId: AiPlayerId = 'ai-1';
    const messageId: MessageId = 'msg-1';
    const topic: Topic = 'test.topic';
    const metric: MetricName = 'cpu';

    expect(typeof shardId).toBe('string');
    expect(typeof serverId).toBe('string');
    expect(typeof playerId).toBe('string');
  });

  it('PlayerPosition has x, y, z coordinates', () => {
    const pos: PlayerPosition = { x: 10, y: 20, z: 5 };
    expect(pos.x).toBe(10);
    expect(pos.y).toBe(20);
    expect(pos.z).toBe(5);
  });

  it('AiPlayerState targetId can be null', () => {
    const state: AiPlayerState = {
      aiPlayerId: 'ai-1',
      shardId: 'shard-1',
      position: { x: 0, y: 0, z: 0 },
      role: AiRole.CIVILIAN,
      status: PlayerStatus.CONNECTED,
      profile: { aggression: 0.5, intelligence: 0.5, role: AiRole.CIVILIAN, preferredVehicle: AiVehicleType.NONE, socialLevel: 0.5, missionAffinity: 0.5 },
      currentAction: AiAction.MOVE,
      targetId: null,
      vehicleType: AiVehicleType.NONE,
      alive: true,
      spawnedAt: Date.now(),
      respawnTimer: 0,
    };
    expect(state.targetId).toBeNull();
  });

  it('BusMessage payload can be unknown type', () => {
    const msg: BusMessage = {
      id: 'msg-2',
      topic: 'game.update',
      shardId: 'shard-1',
      sourceServerId: 'srv-1',
      payload: { nested: { deep: true } },
      timestamp: Date.now(),
      sequenceNumber: 2,
      acknowledged: true,
      persisted: true,
    };
    expect(msg.persisted).toBe(true);
  });
});
