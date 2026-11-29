// GAME-PLATFORM-R004.1 — Default config values used when config file is missing or malformed

/** Default configuration values. */
export const DEFAULT_CONFIG = {
  renderQuality: 'high' as const,
  simulationSpeed: 10,
  audioVolume: 1.0,
  movement: {
    walkSpeed: 80,
    sprintSpeed: 160,
  },
};

/**
 * Apply default values to a config object.
 * Used when the config file is missing or malformed.
 */
export function applyDefaults(config: Record<string, unknown>): void {
  if (config['renderQuality'] === undefined) config['renderQuality'] = 'high';
  if (config['simulationSpeed'] === undefined) config['simulationSpeed'] = 10;
  if (config['audioVolume'] === undefined) config['audioVolume'] = 1.0;
  if (config['movement'] === undefined) {
    config['movement'] = { walkSpeed: 80, sprintSpeed: 160 };
  }
}
