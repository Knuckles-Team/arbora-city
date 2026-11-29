// spec: GAME-MCP-MULTIPLEXER-R002
// Tool composition — chains multiple MCP tool calls with dependency resolution.

import type { JsonValue, JsonRpcResponse } from '../core/types.js';
import type { ToolWorkflow, ToolStep, WorkflowExecution } from './types.js';
import { createRegistry, getTool } from '../core/registry.js';

/**
 * Creates a new tool workflow with the given name and steps.
 * <GAME-MCP-MULTIPLEXER-R002>
 */
export function createWorkflow(
  name: string,
  description: string,
  steps: ToolStep[],
): ToolWorkflow {
  return { name, description, steps };
}

/**
 * Validates a workflow's dependency graph for circular references.
 * Returns an error message if a cycle is detected, or null if valid.
 * <GAME-MCP-MULTIPLEXER-R002>
 */
export function validateWorkflow(workflow: ToolWorkflow): string | null {
  // Build dependency graph
  const stepMap = new Map<string, ToolStep>();
  const aliases = new Map<string, string>(); // alias -> toolName

  for (const step of workflow.steps) {
    const key = step.alias || step.toolName;
    stepMap.set(key, step);
    if (step.alias) {
      aliases.set(step.alias, step.toolName);
    }
  }

  // Detect circular dependencies using DFS
  const visited = new Set<string>();
  const inStack = new Set<string>();

  function hasCycle(name: string): boolean {
    if (inStack.has(name)) return true;
    if (visited.has(name)) return false;

    const step = stepMap.get(name);
    if (!step) return false;

    inStack.add(name);
    visited.add(name);

    for (const dep of step.dependsOn || []) {
      if (hasCycle(dep)) return true;
    }

    inStack.delete(name);
    return false;
  }

  for (const key of stepMap.keys()) {
    if (hasCycle(key)) {
      return `Circular dependency detected involving step: ${key}`;
    }
  }

  return null;
}

/**
 * Resolves the execution order of workflow steps using topological sort.
 * Returns steps in the correct order respecting dependencies.
 * <GAME-MCP-MULTIPLEXER-R002>
 */
export function resolveExecutionOrder(workflow: ToolWorkflow): ToolStep[] {
  const stepMap = new Map<string, ToolStep>();
  const result: ToolStep[] = [];
  const visited = new Set<string>();

  for (const step of workflow.steps) {
    const key = step.alias || step.toolName;
    stepMap.set(key, step);
  }

  function visit(step: ToolStep): void {
    const key = step.alias || step.toolName;
    if (visited.has(key)) return;
    visited.add(key);

    for (const dep of step.dependsOn || []) {
      const depStep = stepMap.get(dep) || stepMap.get(dep);
      if (depStep) {
        visit(depStep);
      }
    }

    result.push(step);
  }

  for (const step of workflow.steps) {
    visit(step);
  }

  return result;
}

/**
 * Executes a workflow step by step, passing results between dependent steps.
 * Resolves parameter references (e.g., "${step1.result}") in params.
 * Returns the workflow execution result.
 * <GAME-MCP-MULTIPLEXER-R002>
 */
export async function executeWorkflow(
  workflow: ToolWorkflow,
  registry: ReturnType<typeof createRegistry>,
): Promise<WorkflowExecution> {
  const execution: WorkflowExecution = {
    workflow,
    results: new Map<string, JsonRpcResponse>(),
    errors: new Map<string, Error>(),
  };

  const orderedSteps = resolveExecutionOrder(workflow);

  for (const step of orderedSteps) {
    const stepKey = step.alias || step.toolName;

    // Check dependencies
    if (step.dependsOn) {
      for (const dep of step.dependsOn) {
        if (execution.errors.has(dep)) {
          execution.errors.set(stepKey, new Error(`Dependency '${dep}' failed`));
          break;
        }
      }
      if (execution.errors.has(stepKey)) continue;
    }

    // Resolve parameter references
    let resolvedParams = step.params;
    if (typeof step.params === 'object' && step.params !== null) {
      resolvedParams = resolveReferences(step.params, execution.results);
    }

    // Execute the tool
    const tool = getTool(registry, step.toolName);
    if (!tool) {
      const error = new Error(`Tool not found: ${step.toolName}`);
      execution.errors.set(stepKey, error);
      continue;
    }

    try {
      const response = await tool.handler(resolvedParams);
      execution.results.set(stepKey, response);
    } catch (err) {
      execution.errors.set(stepKey, err as Error);
    }
  }

  return execution;
}

/**
 * Resolves string references like "${stepAlias.result}" in parameter values.
 * <GAME-MCP-MULTIPLEXER-R002>
 */
export function resolveReferences(
  params: JsonValue,
  results: Map<string, JsonRpcResponse>,
): JsonValue {
  if (typeof params === 'string') {
    return params.replace(/\$\{([^}]+)\}/g, (_, ref) => {
      const [alias, field] = ref.split('.');
      const result = results.get(alias);
      if (result && field && typeof result.result === 'object' && result.result !== null) {
        return String((result.result as Record<string, unknown>)[field] ?? '');
      }
      return '';
    });
  }

  if (typeof params === 'object' && params !== null) {
    if (Array.isArray(params)) {
      return params.map(p => resolveReferences(p, results));
    }
    const obj = params as Record<string, JsonValue>;
    const resolved: Record<string, JsonValue> = {};
    for (const [key, value] of Object.entries(obj)) {
      resolved[key] = resolveReferences(value, results);
    }
    return resolved;
  }

  return params;
}
