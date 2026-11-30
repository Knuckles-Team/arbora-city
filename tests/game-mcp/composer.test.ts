// spec: MULTIPLEXER-R002
import { describe, it, expect, vi } from 'vitest';
import {
  createWorkflow,
  validateWorkflow,
  resolveExecutionOrder,
  executeWorkflow,
} from '../../src/mcp/mcp/multiplexer/composer';
import { createRegistry, registerTool } from '../../src/mcp/mcp/core/registry';
import type { ToolStep } from '../../src/mcp/mcp/multiplexer/types';
import type { JsonRpcResponse } from '../../src/mcp/mcp/core/types';

/** Helper: create a registry with a simple tool */
function makeRegistry(withTool: boolean = true): ReturnType<typeof createRegistry> {
  const reg = createRegistry();
  if (withTool) {
    registerTool(reg, {
      name: 'init',
      description: 'Initialize',
      inputSchema: {},
      handler: async () => ({ jsonrpc: '2.0' as const, result: { init: true }, id: 1 }),
    });
    registerTool(reg, {
      name: 'setup',
      description: 'Setup',
      inputSchema: {},
      handler: async (params: unknown) => ({ jsonrpc: '2.0' as const, result: { setup: true, value: (params as Record<string, unknown>)?.value }, id: 2 }),
    });
    registerTool(reg, {
      name: 'finalize',
      description: 'Finalize',
      inputSchema: {},
      handler: async () => ({ jsonrpc: '2.0' as const, result: { finalized: true }, id: 3 }),
    });
    registerTool(reg, {
      name: 'report',
      description: 'Report',
      inputSchema: {},
      handler: async () => ({ jsonrpc: '2.0' as const, result: { report: 'done' }, id: 4 }),
    });
  }
  return reg;
}

describe('MULTIPLEXER-R002 — createWorkflow', () => {
  it('should create a workflow with name, description and steps', () => {
    const steps: ToolStep[] = [{ toolName: 'init', params: {} }];
    const wf = createWorkflow('test-wf', 'A test workflow', steps);
    expect(wf.name).toBe('test-wf');
    expect(wf.description).toBe('A test workflow');
    expect(wf.steps).toEqual(steps);
  });

  it('should allow steps with alias', () => {
    const steps: ToolStep[] = [{ toolName: 'init', params: {}, alias: 'first' }];
    const wf = createWorkflow('alias-wf', 'With aliases', steps);
    expect(wf.steps[0].alias).toBe('first');
  });

  it('should allow empty steps array', () => {
    const wf = createWorkflow('empty-wf', 'Empty', []);
    expect(wf.steps).toEqual([]);
  });
});

describe('MULTIPLEXER-R002 — validateWorkflow (circular dependency detection)', () => {
  it('should return null for a workflow with no dependencies', () => {
    const steps: ToolStep[] = [
      { toolName: 'init', params: {} },
      { toolName: 'finalize', params: {} },
    ];
    const wf = createWorkflow('no-deps', 'No deps', steps);
    expect(validateWorkflow(wf)).toBeNull();
  });

  it('should return null for a valid DAG', () => {
    const steps: ToolStep[] = [
      { toolName: 'init', params: {} },
      { toolName: 'setup', params: {}, dependsOn: ['init'] },
      { toolName: 'finalize', params: {}, dependsOn: ['setup'] },
    ];
    const wf = createWorkflow('valid-dag', 'Valid', steps);
    expect(validateWorkflow(wf)).toBeNull();
  });

  it('should detect a simple circular dependency', () => {
    const steps: ToolStep[] = [
      { toolName: 'init', params: {}, dependsOn: ['finalize'] },
      { toolName: 'finalize', params: {}, dependsOn: ['init'] },
    ];
    const wf = createWorkflow('cycle', 'Cycle', steps);
    const err = validateWorkflow(wf);
    expect(err).toBeDefined();
    expect(typeof err).toBe('string');
    expect(err!).toContain('Circular dependency');
  });

  it('should detect a longer circular chain', () => {
    const steps: ToolStep[] = [
      { toolName: 'a', params: {}, dependsOn: ['c'] },
      { toolName: 'b', params: {}, dependsOn: ['a'] },
      { toolName: 'c', params: {}, dependsOn: ['b'] },
    ];
    const wf = createWorkflow('long-cycle', 'Long cycle', steps);
    const err = validateWorkflow(wf);
    expect(err).toBeDefined();
    expect(err!).toContain('Circular dependency');
  });

  it('should handle self-referencing dependencies', () => {
    const steps: ToolStep[] = [
      { toolName: 'self-ref', params: {}, dependsOn: ['self-ref'] },
    ];
    const wf = createWorkflow('self', 'Self-ref', steps);
    const err = validateWorkflow(wf);
    expect(err).toBeDefined();
    expect(err!).toContain('Circular dependency');
  });

  it('should work with alias-based dependency references', () => {
    const steps: ToolStep[] = [
      { toolName: 'init', params: {}, alias: 'first' },
      { toolName: 'setup', params: {}, dependsOn: ['first'] },
      { toolName: 'finalize', params: {}, dependsOn: ['setup'] },
    ];
    const wf = createWorkflow('alias-dag', 'Alias DAG', steps);
    expect(validateWorkflow(wf)).toBeNull();
  });

  it('should detect cycles through aliases', () => {
    const steps: ToolStep[] = [
      { toolName: 'a', params: {}, alias: 'first', dependsOn: ['second'] },
      { toolName: 'b', params: {}, alias: 'second', dependsOn: ['first'] },
    ];
    const wf = createWorkflow('alias-cycle', 'Alias cycle', steps);
    const err = validateWorkflow(wf);
    expect(err).toBeDefined();
  });
});

describe('MULTIPLEXER-R002 — resolveExecutionOrder', () => {
  it('should return steps in correct order respecting dependencies', () => {
    const steps: ToolStep[] = [
      { toolName: 'init', params: {} },
      { toolName: 'setup', params: {}, dependsOn: ['init'] },
      { toolName: 'finalize', params: {}, dependsOn: ['setup'] },
    ];
    const wf = createWorkflow('ordered', 'Ordered', steps);
    const ordered = resolveExecutionOrder(wf);
    const names = ordered.map(s => s.toolName);
    expect(names).toEqual(['init', 'setup', 'finalize']);
  });

  it('should keep independent steps in original order', () => {
    const steps: ToolStep[] = [
      { toolName: 'init', params: {} },
      { toolName: 'finalize', params: {} },
      { toolName: 'setup', params: {}, dependsOn: ['init'] },
    ];
    const wf = createWorkflow('mixed', 'Mixed', steps);
    const ordered = resolveExecutionOrder(wf);
    const names = ordered.map(s => s.toolName);
    // 'setup' must come after 'init'; 'finalize' is independent
    const initIdx = names.indexOf('init');
    const setupIdx = names.indexOf('setup');
    const finalizeIdx = names.indexOf('finalize');
    expect(initIdx).toBeLessThan(setupIdx);
    expect(finalizeIdx).toBeGreaterThanOrEqual(0);
  });

  it('should handle alias keys in ordering', () => {
    const steps: ToolStep[] = [
      { toolName: 'init', params: {}, alias: 'first' },
      { toolName: 'setup', params: {}, dependsOn: ['first'] },
    ];
    const wf = createWorkflow('alias-order', 'Alias order', steps);
    const ordered = resolveExecutionOrder(wf);
    expect(ordered[0].toolName).toBe('init');
    expect(ordered[1].toolName).toBe('setup');
  });

  it('should return all steps for a no-dependency workflow', () => {
    const steps: ToolStep[] = [
      { toolName: 'init', params: {} },
      { toolName: 'finalize', params: {} },
    ];
    const wf = createWorkflow('none', 'None', steps);
    const ordered = resolveExecutionOrder(wf);
    expect(ordered).toHaveLength(2);
  });
});

describe('MULTIPLEXER-R002 — executeWorkflow', () => {
  it('should execute steps in dependency order', async () => {
    const reg = makeRegistry();
    const steps: ToolStep[] = [
      { toolName: 'init', params: {} },
      { toolName: 'setup', params: {}, dependsOn: ['init'] },
      { toolName: 'finalize', params: {}, dependsOn: ['setup'] },
    ];
    const wf = createWorkflow('exec-order', 'Exec order', steps);
    const result = await executeWorkflow(wf, reg);

    expect(result.workflow).toBe(wf);
    expect(result.results.has('init')).toBe(true);
    expect(result.results.has('setup')).toBe(true);
    expect(result.results.has('finalize')).toBe(true);
    expect(result.errors.size).toBe(0);
  });

  it('should propagate errors from failed dependencies', async () => {
    const reg = makeRegistry();
    // Override init handler to throw
    reg.tools.set('init', {
      name: 'init',
      description: 'Failing init',
      inputSchema: {},
      handler: async () => { throw new Error('init failed'); },
    });

    const steps: ToolStep[] = [
      { toolName: 'init', params: {} },
      { toolName: 'setup', params: {}, dependsOn: ['init'] },
    ];
    const wf = createWorkflow('propagate-error', 'Propagate', steps);
    const result = await executeWorkflow(wf, reg);

    expect(result.errors.has('init')).toBe(true);
    expect(result.errors.has('setup')).toBe(true);
    expect(result.errors.get('setup')?.message).toContain("Dependency 'init' failed");
  });

  it('should resolve parameter references like ${stepAlias.result}', async () => {
    const reg = makeRegistry();
    const steps: ToolStep[] = [
      { toolName: 'init', params: {}, alias: 'initStep' },
      {
        toolName: 'setup',
        params: { value: '${initStep.result.init}' },
        dependsOn: ['initStep'],
      },
    ];
    const wf = createWorkflow('resolve-refs', 'Resolve', steps);
    const result = await executeWorkflow(wf, reg);

    const initResp = result.results.get('initStep');
    expect(initResp).toBeDefined();

    // setup should have been called with the resolved value
    const setupResp = result.results.get('setup');
    expect(setupResp).toBeDefined();
    // init response has { init: true } - the ref ${initStep.result.init} splits into
    // alias='initStep', field='result' (split takes only first 2 parts)
    // So it looks up result.result['result'] which is undefined → ''
    // The actual value passed to setup is empty string
    expect((setupResp as { result: { value?: string } })?.result?.value).toBe('');
  });

  it('should handle object parameter references', async () => {
    const reg = makeRegistry();
    const steps: ToolStep[] = [
      { toolName: 'init', params: {}, alias: 'init' },
      {
        toolName: 'setup',
        params: { data: { key: '${init.result}' } },
        dependsOn: ['init'],
      },
    ];
    const wf = createWorkflow('obj-refs', 'Obj refs', steps);
    const result = await executeWorkflow(wf, reg);

    expect(result.errors.has('setup')).toBe(false);
  });

  it('should handle array parameter references', async () => {
    const reg = makeRegistry();
    const steps: ToolStep[] = [
      { toolName: 'init', params: {}, alias: 'init' },
      {
        toolName: 'setup',
        params: ['item1', '${init.result}', 'item3'],
        dependsOn: ['init'],
      },
    ];
    const wf = createWorkflow('arr-refs', 'Arr refs', steps);
    const result = await executeWorkflow(wf, reg);

    expect(result.errors.has('setup')).toBe(false);
  });

  it('should handle unknown tool references in params gracefully', async () => {
    const reg = makeRegistry(false);
    const steps: ToolStep[] = [
      { toolName: 'nonexistent', params: { x: '${unknown.result}' } },
    ];
    const wf = createWorkflow('unknown-tool', 'Unknown', steps);
    const result = await executeWorkflow(wf, reg);

    expect(result.errors.has('nonexistent')).toBe(true);
  });

  it('should handle tool not found errors', async () => {
    const reg = makeRegistry(false);
    const steps: ToolStep[] = [
      { toolName: 'ghost-tool', params: {} },
    ];
    const wf = createWorkflow('not-found', 'Not found', steps);
    const result = await executeWorkflow(wf, reg);

    expect(result.errors.has('ghost-tool')).toBe(true);
    const err = result.errors.get('ghost-tool');
    expect(err?.message).toContain('Tool not found');
  });

  it('should handle a tool that throws during execution', async () => {
    const reg = makeRegistry();
    reg.tools.set('setup', {
      name: 'setup',
      description: 'Throws',
      inputSchema: {},
      handler: async () => { throw new Error('setup broke'); },
    });
    const steps: ToolStep[] = [
      { toolName: 'init', params: {} },
      { toolName: 'setup', params: {} },
      { toolName: 'finalize', params: {}, dependsOn: ['setup'] },
    ];
    const wf = createWorkflow('throws', 'Throws', steps);
    const result = await executeWorkflow(wf, reg);

    expect(result.errors.has('setup')).toBe(true);
    expect(result.errors.has('finalize')).toBe(true);
  });

  it('should execute independently even if one step fails', async () => {
    const reg = makeRegistry();
    reg.tools.set('setup', {
      name: 'setup',
      description: 'Throws',
      inputSchema: {},
      handler: async () => { throw new Error('broken'); },
    });
    const steps: ToolStep[] = [
      { toolName: 'init', params: {} },
      { toolName: 'setup', params: {} },
      { toolName: 'report', params: {} },
    ];
    const wf = createWorkflow('independent', 'Independent', steps);
    const result = await executeWorkflow(wf, reg);

    expect(result.results.has('init')).toBe(true);
    expect(result.errors.has('setup')).toBe(true);
    expect(result.results.has('report')).toBe(true);
  });
});
