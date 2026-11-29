// spec: GAME-MCP-MULTIPLEXER
// Multiplexer type definitions and interfaces

import type { JsonValue, JsonRpcResponse, JsonRpcRequest } from '../core/types.js';

export interface ToolCall {
  toolName: string;
  params: JsonValue;
}

export interface ToolRoute {
  module: string;
  toolName: string;
}

export interface ToolWorkflow {
  name: string;
  description: string;
  steps: ToolStep[];
}

export interface ToolStep {
  toolName: string;
  params: JsonValue;
  dependsOn?: string[];
  alias?: string;
}

export interface WorkflowExecution {
  workflow: ToolWorkflow;
  results: Map<string, JsonRpcResponse>;
  errors: Map<string, Error>;
}

export interface ParallelExecutionResult {
  successful: JsonRpcResponse[];
  failed: { toolName: string; error: JsonRpcResponse }[];
  totalDurationMs: number;
}

export type ModuleRouter = (toolName: string) => string;
