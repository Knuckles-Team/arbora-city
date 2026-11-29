// GAME-SERVER-CONFIG — Config reload module (exports ConfigHotReload from default.ts)
import { ConfigHotReload } from './default.js';

export { ConfigHotReload };
export { validateConfig, validatePartialConfig, validateChange } from './validate.js';
export { ConfigLoader, validateConfig as validateFromLoader } from './load.js';
export type { ServerConfig, ConfigLoadResult, ValidationResult } from './load.js';
