// GAME-SERVER-CONFIG-R002 — Server config validation

import type { ServerConfig } from './load.js';

export interface ValidationResult {
  /** Whether all validations passed */
  valid: boolean;
  /** List of validation errors */
  errors: string[];
  /** List of warnings (non-blocking) */
  warnings: string[];
}

/** Validate a server configuration */
export function validateConfig(config: ServerConfig): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate server name
  if (!config.serverName || config.serverName.trim().length === 0) {
    errors.push('Server name cannot be empty');
  }
  if (config.serverName.length > 64) {
    errors.push('Server name must be 64 characters or less');
  }

  // Validate max players
  if (!Number.isInteger(config.maxPlayers) || config.maxPlayers < 1) {
    errors.push('Max players must be a positive integer');
  }
  if (config.maxPlayers > 1024) {
    warnings.push('Max players exceeds 1024 — may cause performance issues');
  }

  // Validate game mode
  const validGameModes = ['deathmatch', 'teamdeathmatch', 'capturetheflag', 'domination', 'objective', 'survival', 'custom'];
  if (!validGameModes.includes(config.gameMode)) {
    errors.push(`Invalid game mode: ${config.gameMode}`);
  }

  // Validate map name
  if (!config.mapName || config.mapName.trim().length === 0) {
    errors.push('Map name cannot be empty');
  }

  // Validate difficulty
  const validDifficulties = ['easy', 'normal', 'hard', 'expert'];
  if (!validDifficulties.includes(config.difficulty)) {
    errors.push(`Invalid difficulty: ${config.difficulty}`);
  }

  // Validate tick rate
  if (!Number.isInteger(config.tickRate) || config.tickRate < 10) {
    errors.push('Tick rate must be at least 10');
  }
  if (config.tickRate > 120) {
    warnings.push('Tick rate above 120 may cause latency issues');
  }

  // Validate region
  const validRegions = ['us-east', 'us-west', 'eu-west', 'eu-east', 'asia', 'oceania'];
  if (!validRegions.includes(config.region)) {
    warnings.push(`Unrecognized region: ${config.region}`);
  }

  // Validate password (if set)
  if (config.password.length > 0 && config.password.length > 32) {
    warnings.push('Password exceeds 32 characters — some clients may truncate');
  }

  // Validate custom config entries
  for (const [key, value] of Object.entries(config.custom)) {
    if (typeof key !== 'string' || key.length > 64) {
      errors.push(`Custom config key too long: ${key}`);
    }
    if (typeof value === 'string' && value.length > 10240) {
      errors.push(`Custom config value too long for key: ${key}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/** Validate a partial config (after defaults applied) */
export function validatePartialConfig(partial: Partial<ServerConfig>): ValidationResult {
  // For partial configs, we allow some fields to be absent
  // Apply defaults first
  const { DEFAULT_SERVER_CONFIG, applyDefaults } = require('./load.js');
  const fullConfig = applyDefaults(partial);
  return validateConfig(fullConfig);
}

/** Check if a config change is valid (compares old and new) */
export function validateChange(
  oldConfig: ServerConfig,
  newConfig: Partial<ServerConfig>,
): ValidationResult {
  // Check for changes that require a server restart
  const restartRequired = ['maxPlayers', 'gameMode', 'mapName', 'tickRate'];
  for (const key of restartRequired) {
    const typedKey = key as keyof ServerConfig;
    if (newConfig[typedKey] !== undefined && oldConfig[typedKey] !== newConfig[typedKey]) {
      // Log a warning but don't block the change
    }
  }
  return validateConfig({ ...oldConfig, ...newConfig });
}
