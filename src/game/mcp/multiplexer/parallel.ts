// spec: GAME-MCP-MULTIPLEXER-R003
// Parallel execution — runs independent tool calls concurrently.

import type { JsonValue, JsonRpcResponse } from '../core/types.js';
import type { ParallelExecutionResult } from './types.js';
import { getTool, createRegistry } from '../core/registry.js';
import { createSuccessResponse, createErrorResponse } from '../core/jsonrpc.js';

/** Maximum number of parallel tool calls */
export const MAX_PARALLEL_CALLS = 8;

/**
 * Identifies which tool calls can run in parallel (no dependencies).
 * Groups independent tools into execution batches.
 * <GAME-MCP-MULTIPLEXER-R003>
 */
export function identifyParallelBatches(steps: {
  toolName: string;
  params: JsonValue;
  dependsOn?: string[];
  alias?: string;
}): string[][] {
  const aliasMap = new Map<string, string>();
  const allAliases = new Set<string>();

  for (const step of steps) {
    const alias = step.alias || step.toolName;
    aliasMap.set(alias, step.toolName);
    allAliases.add(alias);
  }

  const batches: string[][] = [];
  const completed = new Set<string>();
  let remaining = [...allAliases];

  while (remaining.length > 0) {
    const batch: string[] = [];

    for (const alias of remaining) {
      const step = steps.find(s => (s.alias || s.toolName) === alias);
      const deps = step?.dependsOn || [];

      // A step is ready if all its dependencies are completed
      if (deps.every(dep => completed.has(dep))) {
        batch.push(alias);
      }
    }

    if (batch.length === 0) {
      // Deadlock — add remaining as a batch
      batch.push(...remaining);
    }

    batches.push(batch);
    for (const alias of batch) {
      completed.add(alias);
    }
    remaining = remaining.filter(a => !batch.includes(a));
  }

  return batches;
}

/**
 * Executes a batch of independent tool calls in parallel.
 * Waits for all to complete, then returns aggregated results.
 * <GAME-MCP-MULTIPLEXER-R003>
 */
export async function executeBatch(
  steps: {
    toolName: string;
    params: JsonValue;
    alias?: string;
  }[],
  registry: ReturnType<typeof createRegistry>,
): Promise<ParallelExecutionResult> {
  const startTime = Date.now();
  const successful: JsonRpcResponse[] = [];
  const failed: { toolName: string; error: JsonRpcResponse }[] = [];

  // Limit parallelism
  const limitedSteps = steps.slice(0, MAX_PARALLEL_CALLS);

  const promises = limitedSteps.map(async (step) => {
    const tool = getTool(registry, step.toolName);
    if (!tool) {
      return {
        toolName: step.toolName,
        response: createErrorResponse(step.alias || step.toolName, -32601, `Tool not found: ${step.toolName}`),
        success: false,
      };
    }

    try {
      const response = await tool.handler(step.params);
      return {
        toolName: step.toolName,
        response,
        success: true,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return {
        toolName: step.toolName,
        response: createErrorResponse(step.alias || step.toolName, -32603, message),
        success: false,
      };
    }
  });

  const results = await Promise.allSettled(promises);

  for (const result of results) {
    if (result.status === 'fulfilled' && result.value.success) {
      successful.push(result.value.response);
    } else if (result.status === 'fulfilled' && !result.value.success) {
      failed.push({
        toolName: result.value.toolName,
        error: result.value.response,
      });
    }
  }

  return {
    successful,
    failed,
    totalDurationMs: Date.now() - startTime,
  };
}

/**
 * Executes multiple tool calls in parallel, grouping independent ones.
 * Handles dependencies by running them in sequential batches.
 * <GAME-MCP-MULTIPLEXER-R003>
 */
export async function executeParallel(
  steps: {
    toolName: string;
    params: JsonValue;
    dependsOn?: string[];
    alias?: string;
  }[],
  registry: ReturnType<typeof createRegistry>,
): Promise<ParallelExecutionResult> {
  const batches = identifyParallelBatches(steps);
  const allSuccessful: JsonRpcResponse[] = [];
  const allFailed: { toolName: string; error: JsonRpcResponse }[] = [];
  const startTime = Date.now();

  for (const batchAliases of batches) {
    const batchSteps = steps.filter(s =>
      batchAliases.includes(s.alias || s.toolName),
    );

    const batchResult = await executeBatch(batchSteps, registry);
    allSuccessful.push(...batchResult.successful);
    allFailed.push(...batchResult.failed);
  }

  return {
    successful: allSuccessful,
    failed: allFailed,
    totalDurationMs: Date.now() - startTime,
  };
}

/**
 * Checks if a set of steps can all run in parallel (no dependencies between them).
 * <GAME-MCP-MULTIPLEXER-R003>
 */
export function canRunInParallel(steps: { dependsOn?: string[] }[]): boolean {
  for (const step of steps) {
    if (step.dependsOn && step.dependsOn.length > 0) {
      return false;
    }
  }
  return true;
}
