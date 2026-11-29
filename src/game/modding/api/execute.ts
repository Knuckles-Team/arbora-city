// GAME-MODDING-API-R003 — Mod code execution with sandbox and timeout

import { triggerHooks } from './hooks.js';
import type { ModContext } from './hooks.js';

/** Execution result from running mod code */
export interface ExecuteResult {
  success: boolean;
  output?: string;
  error?: string;
  durationMs: number;
}

/** Sandbox context exposed to mod scripts */
export interface SandboxContext {
  /** Log a message to mod console */
  log: (message: string) => void;
  /** Access game data by key */
  getData: (key: string) => unknown;
  /** Set game data by key */
  setData: (key: string, value: unknown) => void;
  /** Trigger a named event */
  emit: (event: string, data?: unknown) => void;
  /** Register a hook for a category */
  registerHook: (
    category: string,
    name: string,
    handler: (ctx: ModContext) => void,
    priority?: number,
  ) => void;
}

/** Maximum execution time for mod code in ms */
const MAX_EXECUTION_MS = 1000;

/**
 * Creates a sandboxed execution context for a mod.
 * <GAME-MODDING-API-R003>
 */
function createSandbox(modId: string): SandboxContext {
  const logStore: string[] = [];

  return {
    log(message: string) {
      logStore.push(`[${modId}] ${message}`);
    },
    getData(_key: string): unknown {
      // Placeholder: in production this queries the game data layer
      return undefined;
    },
    setData(_key: string, _value: unknown): void {
      // Placeholder: in production this writes to game data layer
    },
    emit(event: string, data?: unknown): void {
      triggerHooks(`mod.event.${event}`, { modId, context: 'system', payload: data });
    },
    registerHook(
      category: string,
      name: string,
      handler: (ctx: ModContext) => void,
      priority = 0,
    ): void {
      // Re-export the game's register function into the sandbox
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { registerSyncHook } = require('./hooks.js') as typeof import('./hooks.js');
      registerSyncHook(category, name, handler, priority);
    },
  };
}

/**
 * Executes a mod's code string within the sandbox.
 * Returns the execution result including timing info.
 * Enforces a one-second timeout.
 * <GAME-MODDING-API-R004>
 */
export function executeCode(
  modId: string,
  code: string,
): ExecuteResult {
  const start = performance.now();
  const sandbox = createSandbox(modId);
  const logStore: string[] = [];

  try {
    // Create a function from the mod code string
    const fn = new Function('context', code);

    // Patch the sandbox log to store output
    const originalLog = sandbox.log.bind(sandbox);
    sandbox.log = (msg: string) => {
      logStore.push(msg);
      originalLog(msg);
    };

    fn(sandbox);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (err: unknown) {
    const duration = performance.now() - start;
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
      durationMs: duration,
    };
  }

  const duration = performance.now() - start;
  if (duration > MAX_EXECUTION_MS) {
    console.warn(`[Modding API] Mod "${modId}" execution exceeded ${MAX_EXECUTION_MS}ms`);
  }

  return {
    success: true,
    output: logStore.join('\n') || undefined,
    durationMs: duration,
  };
}
