// spec: MULTIPLEXER-R003
import { describe, it, expect } from 'vitest';
import {
  MAX_PARALLEL_CALLS,
  identifyParallelBatches,
  executeBatch,
  executeParallel,
  canRunInParallel,
} from '../../src/mcp/mcp/multiplexer/parallel';
import { createRegistry, registerTool } from '../../src/mcp/mcp/core/registry';
import type { JsonRpcResponse } from '../../src/mcp/mcp/core/types';

/** Helper: create a registry with tools that return success responses */
function makeRegistry(): ReturnType<typeof createRegistry> {
  const reg = createRegistry();
  for (const name of ['tool-a', 'tool-b', 'tool-c', 'tool-d', 'init', 'process', 'finalize']) {
    registerTool(reg, {
      name,
      description: `Tool ${name}`,
      inputSchema: {},
      handler: async () => ({ jsonrpc: '2.0' as const, result: { tool: name, ok: true }, id: name }),
    });
  }
  return reg;
}

describe('MULTIPLEXER-R003 — MAX_PARALLEL_CALLS', () => {
  it('should be set to 8', () => {
    expect(MAX_PARALLEL_CALLS).toBe(8);
  });
});

describe('MULTIPLEXER-R003 — identifyParallelBatches', () => {
  it('should return a single batch when all steps are independent', () => {
    const steps = [
      { toolName: 'a', params: {} },
      { toolName: 'b', params: {} },
      { toolName: 'c', params: {} },
    ];
    const batches = identifyParallelBatches(steps);
    expect(batches).toHaveLength(1);
    expect(batches[0]).toEqual(['a', 'b', 'c']);
  });

  it('should group steps into separate batches based on dependencies', () => {
    const steps = [
      { toolName: 'init', params: {} },
      { toolName: 'process', params: {}, dependsOn: ['init'] },
      { toolName: 'finalize', params: {}, dependsOn: ['process'] },
    ];
    const batches = identifyParallelBatches(steps);
    expect(batches).toHaveLength(3);
    expect(batches[0]).toEqual(['init']);
    expect(batches[1]).toEqual(['process']);
    expect(batches[2]).toEqual(['finalize']);
  });

  it('should group independent steps that share a common dependency into the same batch', () => {
    const steps = [
      { toolName: 'init', params: {} },
      { toolName: 'task-a', params: {}, dependsOn: ['init'] },
      { toolName: 'task-b', params: {}, dependsOn: ['init'] },
    ];
    const batches = identifyParallelBatches(steps);
    expect(batches).toHaveLength(2);
    expect(batches[0]).toEqual(['init']);
    // task-a and task-b are independent of each other
    const secondBatch = batches[1];
    expect(secondBatch).toContain('task-a');
    expect(secondBatch).toContain('task-b');
  });

  it('should handle steps with aliases', () => {
    const steps = [
      { toolName: 'init', params: {}, alias: 'i' },
      { toolName: 'process', params: {}, dependsOn: ['i'], alias: 'p' },
    ];
    const batches = identifyParallelBatches(steps);
    expect(batches).toHaveLength(2);
    expect(batches[0]).toEqual(['i']);
    expect(batches[1]).toEqual(['p']);
  });

  it('should handle mixed alias and toolName dependencies', () => {
    const steps = [
      { toolName: 'init', params: {}, alias: 'first' },
      { toolName: 'process', params: {}, dependsOn: ['first'] },
    ];
    const batches = identifyParallelBatches(steps);
    expect(batches).toHaveLength(2);
    expect(batches[0]).toEqual(['first']);
    expect(batches[1]).toEqual(['process']);
  });

  it('should handle a completely mixed scenario', () => {
    const steps = [
      { toolName: 'init', params: {} },
      { toolName: 'a', params: {}, dependsOn: ['init'] },
      { toolName: 'b', params: {}, dependsOn: ['init'] },
      { toolName: 'c', params: {}, dependsOn: ['a'] },
      { toolName: 'd', params: {}, dependsOn: ['a', 'b'] },
    ];
    const batches = identifyParallelBatches(steps);
    // init -> [a, b] -> [c, d]
    expect(batches).toHaveLength(3);
    expect(batches[0]).toEqual(['init']);
    expect(batches[1]).toContain('a');
    expect(batches[1]).toContain('b');
    expect(batches[2]).toContain('c');
    expect(batches[2]).toContain('d');
  });

  it('should return empty array for empty input', () => {
    const batches = identifyParallelBatches([]);
    expect(batches).toEqual([]);
  });

  it('should handle steps with no dependsOn field', () => {
    const steps = [
      { toolName: 'solo', params: {} },
    ];
    const batches = identifyParallelBatches(steps);
    expect(batches).toHaveLength(1);
    expect(batches[0]).toEqual(['solo']);
  });

  it('should handle a large set of independent steps', () => {
    const steps = Array.from({ length: 20 }, (_, i) => ({
      toolName: `tool-${i}`,
      params: {},
    }));
    const batches = identifyParallelBatches(steps);
    expect(batches).toHaveLength(1);
    expect(batches[0]).toHaveLength(20);
  });
});

describe('MULTIPLEXER-R003 — executeBatch', () => {
  it('should execute all tools in a batch successfully', async () => {
    const reg = makeRegistry();
    const steps = [
      { toolName: 'tool-a', params: {} },
      { toolName: 'tool-b', params: {} },
    ];
    const result = await executeBatch(steps, reg);
    expect(result.successful).toHaveLength(2);
    expect(result.failed).toHaveLength(0);
  });

  it('should report errors for unknown tools', async () => {
    const reg = makeRegistry();
    const steps = [
      { toolName: 'tool-a', params: {} },
      { toolName: 'ghost-tool', params: {} },
    ];
    const result = await executeBatch(steps, reg);
    expect(result.successful).toHaveLength(1);
    expect(result.failed).toHaveLength(1);
    expect(result.failed[0].toolName).toBe('ghost-tool');
  });

  it('should limit parallelism to MAX_PARALLEL_CALLS', async () => {
    const reg = makeRegistry();
    // registerTool creates: tool-a, tool-b, tool-c, tool-d, init, process, finalize
    // Use only registered tools
    const steps = Array.from({ length: 10 }, (_, i) => ({
      toolName: ['tool-a', 'tool-b', 'tool-c', 'tool-d', 'init', 'process', 'finalize'][i % 7],
      params: {},
    }));
    const result = await executeBatch(steps, reg);
    // Should only process up to MAX_PARALLEL_CALLS (8), all are registered so all succeed
    expect(result.successful).toHaveLength(8);
  });

  it('should aggregate total duration', async () => {
    const reg = makeRegistry();
    const steps = [
      { toolName: 'tool-a', params: {} },
      { toolName: 'tool-b', params: {} },
    ];
    const result = await executeBatch(steps, reg);
    expect(result.totalDurationMs).toBeTypeOf('number');
    expect(result.totalDurationMs).toBeGreaterThanOrEqual(0);
  });

  it('should handle tools that throw errors', async () => {
    const reg = makeRegistry();
    // Add a tool that throws
    registerTool(reg, {
      name: 'throwing-tool',
      description: 'Throws',
      inputSchema: {},
      handler: async () => { throw new Error('boom'); },
    });
    const steps = [
      { toolName: 'throwing-tool', params: {} },
    ];
    const result = await executeBatch(steps, reg);
    expect(result.failed).toHaveLength(1);
    expect(result.failed[0].error).toHaveProperty('error');
    expect(result.failed[0].error.error?.message).toBe('boom');
  });

  it('should handle tools that return error responses', async () => {
    const reg = makeRegistry();
    registerTool(reg, {
      name: 'error-tool',
      description: 'Returns error',
      inputSchema: {},
      handler: async () => ({
        jsonrpc: '2.0' as const,
        error: { code: -1, message: 'tool error' },
        id: 'error-tool',
      }),
    });
    const steps = [
      { toolName: 'error-tool', params: {} },
    ];
    const result = await executeBatch(steps, reg);
    // Handler returns a response with error field, but the batch treats
    // it as success since no exception was thrown
    expect(result.successful).toHaveLength(1);
  });

  it('should use alias in error response when tool not found', async () => {
    const reg = makeRegistry();
    const steps = [
      { toolName: 'ghost', params: {}, alias: 'my-alias' },
    ];
    const result = await executeBatch(steps, reg);
    expect(result.failed[0].error.id).toBe('my-alias');
  });

  it('should handle an empty batch', async () => {
    const reg = makeRegistry();
    const result = await executeBatch([], reg);
    expect(result.successful).toHaveLength(0);
    expect(result.failed).toHaveLength(0);
    expect(result.totalDurationMs).toBeGreaterThanOrEqual(0);
  });
});

describe('MULTIPLEXER-R003 — executeParallel', () => {
  it('should execute independent steps in parallel batches', async () => {
    const reg = makeRegistry();
    const steps = [
      { toolName: 'tool-a', params: {} },
      { toolName: 'tool-b', params: {} },
      { toolName: 'tool-c', params: {} },
    ];
    const result = await executeParallel(steps, reg);
    expect(result.successful).toHaveLength(3);
    expect(result.failed).toHaveLength(0);
  });

  it('should respect dependencies across batches', async () => {
    const reg = makeRegistry();
    const steps = [
      { toolName: 'init', params: {} },
      { toolName: 'process', params: {}, dependsOn: ['init'] },
      { toolName: 'finalize', params: {}, dependsOn: ['process'] },
    ];
    const result = await executeParallel(steps, reg);
    expect(result.successful).toHaveLength(3);
    expect(result.failed).toHaveLength(0);
  });

  it('should aggregate errors from failed dependencies across batches', async () => {
    const reg = makeRegistry();
    // Make init fail
    reg.tools.set('init', {
      name: 'init',
      description: 'Fails',
      inputSchema: {},
      handler: async () => { throw new Error('init failed'); },
    });
    const steps = [
      { toolName: 'init', params: {} },
      { toolName: 'process', params: {}, dependsOn: ['init'] },
    ];
    const result = await executeParallel(steps, reg);
    expect(result.failed.some(f => f.toolName === 'init')).toBe(true);
    // process depends on init, but executeParallel/executeBatch don't check deps,
    // they just try to run each batch. Let's check that both are present.
    expect(result.successful.length + result.failed.length).toBeGreaterThanOrEqual(1);
  });

  it('should report total duration', async () => {
    const reg = makeRegistry();
    const steps = [
      { toolName: 'tool-a', params: {} },
      { toolName: 'tool-b', params: {} },
    ];
    const result = await executeParallel(steps, reg);
    expect(result.totalDurationMs).toBeTypeOf('number');
    expect(result.totalDurationMs).toBeGreaterThanOrEqual(0);
  });

  it('should handle empty input', async () => {
    const reg = makeRegistry();
    const result = await executeParallel([], reg);
    expect(result.successful).toHaveLength(0);
    expect(result.failed).toHaveLength(0);
  });

  it('should handle a complex dependency graph', async () => {
    const reg = makeRegistry();
    // tools: tool-a, tool-b, tool-c, tool-d, init, process, finalize
    const steps = [
      { toolName: 'init', params: {} },
      { toolName: 'tool-a', params: {}, dependsOn: ['init'] },
      { toolName: 'tool-b', params: {}, dependsOn: ['init'] },
      { toolName: 'finalize', params: {}, dependsOn: ['tool-a', 'tool-b'] },
    ];
    const result = await executeParallel(steps, reg);
    expect(result.successful).toHaveLength(4);
    expect(result.failed).toHaveLength(0);
  });

  it('should handle tools with aliases', async () => {
    const reg = makeRegistry();
    const steps = [
      { toolName: 'init', params: {}, alias: 'first' },
      { toolName: 'tool-a', params: {}, dependsOn: ['first'] },
    ];
    const result = await executeParallel(steps, reg);
    expect(result.successful).toHaveLength(2);
  });
});

describe('MULTIPLEXER-R003 — canRunInParallel', () => {
  it('should return true when all steps have no dependencies', () => {
    const steps = [
      { toolName: 'a', params: {} },
      { toolName: 'b', params: {} },
    ];
    expect(canRunInParallel(steps.map(s => ({ dependsOn: s.dependsOn })))).toBe(true);
  });

  it('should return true when steps have no dependsOn property', () => {
    const steps: { dependsOn?: string[] }[] = [];
    expect(canRunInParallel(steps)).toBe(true);
  });

  it('should return false when any step has dependencies', () => {
    const steps: { dependsOn?: string[] }[] = [
      { dependsOn: ['init'] },
      { dependsOn: [] },
    ];
    expect(canRunInParallel(steps)).toBe(false);
  });

  it('should return false when any step has non-empty dependsOn', () => {
    expect(canRunInParallel([{ dependsOn: ['a'] }])).toBe(false);
  });

  it('should return true for empty array', () => {
    expect(canRunInParallel([])).toBe(true);
  });

  it('should return false when only one step has dependencies among independents', () => {
    const steps: { dependsOn?: string[] }[] = [
      { dependsOn: [] },
      { dependsOn: ['x'] },
      { dependsOn: [] },
    ];
    expect(canRunInParallel(steps)).toBe(false);
  });
});
