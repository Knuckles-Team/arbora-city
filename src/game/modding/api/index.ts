// GAME-MODDING-API — Public API for the modding subsystem

export {
  registerSyncHook,
  registerAsyncHook,
  triggerHooks,
  unregisterHook,
  listHooks,
} from './hooks.js';

export type { ModHook, ModContext } from './hooks.js';

export { executeCode } from './execute.js';
export type { ExecuteResult, SandboxContext } from './execute.js';

export {
  grantAccess,
  hasAccess,
  getAccessRules,
  revokeAccess,
} from './access.js';

export type { PermissionLevel, AccessRule } from './access.js';

export {
  emitEvent,
  subscribe,
  getEventLog,
} from './events.js';

export type { ModEvent } from './events.js';
