// spec: GAME-MCP-MULTIPLEXER
// MCP multiplexer public API — tool routing, composition, and parallel execution.

export type {
  ToolCall,
  ToolRoute,
  ToolWorkflow,
  ToolStep,
  WorkflowExecution,
  ParallelExecutionResult,
  ModuleRouter,
} from './types.js';

export {
  createRouter,
  routeTool,
  routeRequest,
  addRoute,
  removeRoute,
  clearRoutes,
  listRoutes,
  setDefaultModule,
  resolveModuleHandler,
} from './router.js';

export {
  createWorkflow,
  validateWorkflow,
  resolveExecutionOrder,
  executeWorkflow,
  resolveReferences,
} from './composer.js';

export {
  identifyParallelBatches,
  executeBatch,
  executeParallel,
  canRunInParallel,
  MAX_PARALLEL_CALLS,
} from './parallel.js';
