// GAME-NETWORKING-LATENCY,R008,BANDWIDTH-R004 — Test: Latency prediction, throttling, priority queue
// T-005: Client prediction, state rollback, interpolation, bandwidth throttle, priority queue

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ClientPredictor, type ActionEntry } from '../../src/networking/latency/predict.ts';
import { StateRollback, type StateSnapshot } from '../../src/networking/latency/rollback.ts';
import { ActionReplayer } from '../../src/networking/latency/replay.ts';
import { StateReconciler } from '../../src/networking/latency/reconcile.ts';
import { StateInterpolator, type InterpolationState } from '../../src/networking/latency/interpolate.ts';
import { LatencyMeasurer, type LatencySample } from '../../src/networking/latency/measure.ts';
import { PredictionAdjuster } from '../../src/networking/latency/adjust.ts';
import { Retransmitter, type RetransmitEntry } from '../../src/networking/retransmit.ts';
import { BandwidthThrottler } from '../../src/networking/bandwidth/throttle.ts';
import { MessagePriorityQueue } from '../../src/networking/bandwidth/priority.ts';

describe('T-005: ClientPredictor — predict', () => {
  it('should record an action and increment tick', () => {
    const predictor = new ClientPredictor();
    expect(predictor.getCurrentTick()).toBe(0);

    const action: ActionEntry = { type: 'move', tick: 0, params: { x: 10, y: 20 } };
    const predicted = predictor.predict(action);

    expect(predicted.tick).toBe(1);
    expect(predicted.action.type).toBe('move');
    expect(predictor.getCurrentTick()).toBe(1);
  });

  it('should store action in the log', () => {
    const predictor = new ClientPredictor();
    predictor.predict({ type: 'shoot', tick: 0, params: { target: 'enemy1' } });
    predictor.predict({ type: 'move', tick: 0, params: { x: 5 } });

    const log = predictor.getActionLog();
    expect(log).toHaveLength(2);
    expect(log[0].type).toBe('shoot');
    expect(log[1].type).toBe('move');
  });

  it('should store predicted state with action type as key', () => {
    const predictor = new ClientPredictor();
    predictor.predict({ type: 'move', tick: 0, params: { x: 10 } });

    const state = predictor.getState();
    expect(state['move']).toEqual({ x: 10 });
  });

  it('should clear the action log', () => {
    const predictor = new ClientPredictor();
    predictor.predict({ type: 'move', tick: 0, params: {} });
    predictor.clearLog();

    expect(predictor.getActionLog()).toHaveLength(0);
  });

  it('should return a copy of predicted state', () => {
    const predictor = new ClientPredictor();
    predictor.predict({ type: 'move', tick: 0, params: { x: 10 } });

    const state1 = predictor.getState();
    const state2 = predictor.getState();
    expect(state1).toEqual(state2);
  });
});

describe('T-005: StateRollback — history management', () => {
  it('should record and retrieve snapshots', () => {
    const rollback = new StateRollback();

    rollback.record(1, { pos: 10 });
    rollback.record(2, { pos: 20 });

    const history = rollback.getHistory();
    expect(history).toHaveLength(2);
    expect(history[0].tick).toBe(1);
    expect(history[1].tick).toBe(2);
  });

  it('should roll back to exact tick', () => {
    const rollback = new StateRollback();

    rollback.record(1, { pos: 10 });
    rollback.record(2, { pos: 20 });
    rollback.record(3, { pos: 30 });

    const result = rollback.rollbackTo(2);
    expect(result?.tick).toBe(2);
    expect(result?.state).toEqual({ pos: 20 });
  });

  it('should fall back to latest when target tick not found', () => {
    const rollback = new StateRollback();

    rollback.record(1, { pos: 10 });
    rollback.record(3, { pos: 30 });

    const result = rollback.rollbackTo(2); // tick 2 not recorded
    expect(result?.tick).toBe(3); // falls back to latest
  });

  it('should fall back to oldest when rolling back past history', () => {
    const rollback = new StateRollback();

    rollback.record(1, { pos: 10 });
    const result = rollback.rollbackByOffset(100); // way beyond history
    expect(result?.tick).toBe(1); // falls back to oldest
  });

  it('should clear history', () => {
    const rollback = new StateRollback();
    rollback.record(1, { pos: 10 });
    rollback.clear();

    expect(rollback.getHistory()).toHaveLength(0);
  });

  it('should handle empty history rollback gracefully', () => {
    const rollback = new StateRollback();

    const result = rollback.rollbackTo(5);
    expect(result).toBeNull();
  });
});

describe('T-005: ActionReplayer — replay', () => {
  it('should replay actions onto base state', () => {
    const replayer = new ActionReplayer();
    const baseState = { pos: 0 };
    const actions: ActionEntry[] = [
      { type: 'move', tick: 1, params: { x: 10 } },
      { type: 'move', tick: 2, params: { x: 20 } },
    ];

    const result = replayer.replay(baseState, actions);
    // Last action wins
    expect(result).toEqual({ pos: 0, move: { x: 20 } });
  });

  it('should apply a single action', () => {
    const replayer = new ActionReplayer();
    const state = replayer.applyAction({ pos: 0 }, { type: 'shoot', tick: 1, params: { target: 'goblin' } });
    expect(state).toEqual({ pos: 0, shoot: { target: 'goblin' } });
  });
});

describe('T-005: StateReconciler — reconcile', () => {
  it('should return server state and actions to replay', () => {
    const reconciler = new StateReconciler();

    const serverTick = { tick: 5, state: { pos: 100 } };
    const localActions: ActionEntry[] = [
      { type: 'move', tick: 3, params: { x: 10 } },
      { type: 'move', tick: 6, params: { x: 60 } },
    ];

    const result = reconciler.reconcile(serverTick, localActions);
    expect(result.reconciled).toEqual({ pos: 100 });
    expect(result.replayActions).toHaveLength(1);
    expect(result.replayActions[0].tick).toBe(6);
  });

  it('should not replay actions before server tick', () => {
    const reconciler = new StateReconciler();

    const serverTick = { tick: 10, state: { pos: 200 } };
    const localActions: ActionEntry[] = [
      { type: 'move', tick: 5, params: { x: 50 } },
      { type: 'move', tick: 8, params: { x: 80 } },
    ];

    const result = reconciler.reconcile(serverTick, localActions);
    expect(result.replayActions).toEqual([]);
  });

  it('should store server tick', () => {
    const reconciler = new StateReconciler();
    const tick = reconciler.receiveServerTick(42, { pos: 300 });
    expect(tick.tick).toBe(42);
    expect(tick.state).toEqual({ pos: 300 });
  });
});

describe('T-005: StateInterpolator — interpolation', () => {
  it('should interpolate between numeric values', () => {
    const interpolator = new StateInterpolator();

    const state: InterpolationState = {
      previous: { pos: 0, vel: 0 },
      previousTick: 1,
      current: { pos: 100, vel: 10 },
      currentTick: 2,
    };

    const result = interpolator.interpolate(state, 0.5);
    expect(result.pos).toBe(50);
    expect(result.vel).toBe(5);
  });

  it('should clamp alpha to [0, 1]', () => {
    const interpolator = new StateInterpolator();

    const state: InterpolationState = {
      previous: { val: 0 },
      previousTick: 1,
      current: { val: 100 },
      currentTick: 2,
    };

    expect(interpolator.interpolate(state, -0.5).val).toBe(0);
    expect(interpolator.interpolate(state, 1.5).val).toBe(100);
  });

  it('should interpolate vectors', () => {
    const interpolator = new StateInterpolator();

    const state: InterpolationState = {
      previous: { pos: [0, 0, 0] },
      previousTick: 1,
      current: { pos: [100, 200, 300] },
      currentTick: 2,
    };

    const result = interpolator.interpolate(state, 0.5);
    const pos = result.pos as number[];
    expect(pos).toEqual([50, 100, 150]);
  });

  it('should fall back to current for non-numeric, non-vector values', () => {
    const interpolator = new StateInterpolator();

    const state: InterpolationState = {
      previous: { name: 'old' },
      previousTick: 1,
      current: { name: 'new' },
      currentTick: 2,
    };

    const result = interpolator.interpolate(state, 0.5);
    expect(result.name).toBe('new');
  });

  it('should compute alpha from elapsed time', () => {
    const interpolator = new StateInterpolator();
    expect(interpolator.computeAlpha(50, 100)).toBeCloseTo(0.5);
    expect(interpolator.computeAlpha(200, 100)).toBe(1);
    expect(interpolator.computeAlpha(0, 100)).toBe(0);
  });
});

describe('T-005: LatencyMeasurer — ping/pong', () => {
  it('should return null when no ping sent', () => {
    const measurer = new LatencyMeasurer(() => {});
    expect(measurer.receivePong()).toBeNull();
  });

  it('should measure RTT', () => {
    const samples: LatencySample[] = [];
    const measurer = new LatencyMeasurer((sample) => samples.push(sample));

    measurer.sendPing();
    const sample = measurer.receivePong();

    expect(sample).not.toBeNull();
    expect(sample!.latencyMs).toBeGreaterThanOrEqual(0);
    expect(sample!.timestamp).toBeGreaterThan(0);
    expect(samples).toHaveLength(1);
  });

  it('should aggregate latency statistics', () => {
    const measurer = new LatencyMeasurer(() => {});

    // Manually inject samples
    (measurer as any).samples = [
      { latencyMs: 10, timestamp: 100 },
      { latencyMs: 20, timestamp: 200 },
      { latencyMs: 30, timestamp: 300 },
    ];

    expect(measurer.getAverageLatency()).toBe(20);
    expect(measurer.getMinLatency()).toBe(10);
    expect(measurer.getMaxLatency()).toBe(30);
    expect(measurer.getLatestLatency()).toBe(30);
  });

  it('should return 0 for stats when empty', () => {
    const measurer = new LatencyMeasurer(() => {});
    expect(measurer.getAverageLatency()).toBe(0);
    expect(measurer.getMinLatency()).toBe(0);
    expect(measurer.getMaxLatency()).toBe(0);
    expect(measurer.getLatestLatency()).toBe(0);
  });

  it('should reset samples', () => {
    const measurer = new LatencyMeasurer(() => {});
    (measurer as any).samples = [{ latencyMs: 10, timestamp: 100 }];
    measurer.reset();
    expect(measurer.getAverageLatency()).toBe(0);
  });
});

describe('T-005: BandwidthThrottler', () => {
  it('should allow send when tokens available', () => {
    const throttler = new BandwidthThrottler(1000, 100); // 1000 bytes/s, 100 burst
    expect(throttler.trySend(50)).toBe(true);
  });

  it('should reject send when tokens insufficient', () => {
    const throttler = new BandwidthThrottler(1000, 50); // 1000 bytes/s, 50 burst
    expect(throttler.trySend(100)).toBe(false);
  });

  it('should have correct wait time', () => {
    const throttler = new BandwidthThrottler(1000, 50);
    throttler.trySend(40);
    const waitMs = throttler.getWaitTimeMs(50);
    expect(waitMs).toBeGreaterThan(0);
  });

  it('should report available bytes', () => {
    const throttler = new BandwidthThrottler(1000, 100);
    const available = throttler.getAvailableBytes();
    expect(available).toBeGreaterThan(0);
  });

  it('should become active after sending', () => {
    const throttler = new BandwidthThrottler(1000, 100);
    expect(throttler.isActive()).toBe(false);
    throttler.trySend(10);
    expect(throttler.isActive()).toBe(true);
  });

  it('should reset to full capacity', () => {
    const throttler = new BandwidthThrottler(1000, 100);
    throttler.trySend(50);
    expect(throttler.isActive()).toBe(true);
    throttler.reset();
    expect(throttler.isActive()).toBe(false);
  });
});

describe('T-005: MessagePriorityQueue', () => {
  it('should dequeue highest priority first', () => {
    const queue = new MessagePriorityQueue();
    queue.enqueue(new Uint8Array([1]), 3);
    queue.enqueue(new Uint8Array([2]), 0);
    queue.enqueue(new Uint8Array([3]), 1);

    expect(queue.dequeue()?.[0]).toBe(2);  // priority 0
    expect(queue.dequeue()?.[0]).toBe(3);  // priority 1
    expect(queue.dequeue()?.[0]).toBe(1);  // priority 3
    expect(queue.dequeue()).toBeNull();
  });

  it('should clamp priority to [0, 7]', () => {
    const queue = new MessagePriorityQueue();
    queue.enqueue(new Uint8Array([1]), -5);  // clamps to 0
    queue.enqueue(new Uint8Array([2]), 100); // clamps to 7

    expect(queue.dequeue()?.[0]).toBe(1);
  });

  it('should drop oldest when bucket is full', () => {
    const queue = new MessagePriorityQueue(2);
    queue.enqueue(new Uint8Array([1]), 0);
    queue.enqueue(new Uint8Array([2]), 0);
    queue.enqueue(new Uint8Array([3]), 0); // bucket full, drops [1]

    const result1 = queue.dequeue();
    const result2 = queue.dequeue();
    expect(result1?.[0]).toBe(2);
    expect(result2?.[0]).toBe(3);
    expect(queue.dequeue()).toBeNull();
  });

  it('should report queue size', () => {
    const queue = new MessagePriorityQueue();
    expect(queue.getQueueSize()).toBe(0);
    queue.enqueue(new Uint8Array([1]), 0);
    queue.enqueue(new Uint8Array([2]), 1);
    expect(queue.getQueueSize()).toBe(2);
  });

  it('should report priority counts', () => {
    const queue = new MessagePriorityQueue();
    queue.enqueue(new Uint8Array([1]), 0);
    queue.enqueue(new Uint8Array([2]), 0);
    queue.enqueue(new Uint8Array([3]), 2);

    const counts = queue.getPriorityCounts();
    expect(counts[0]).toBe(2);
    expect(counts[2]).toBe(1);
  });

  it('should clear the queue', () => {
    const queue = new MessagePriorityQueue();
    queue.enqueue(new Uint8Array([1]), 0);
    queue.clear();
    expect(queue.getQueueSize()).toBe(0);
  });
});
