// GAME-SERVER-CREATION — Validation module for server creation
// GAME-SERVER-CREATION-R007 — Template validation

import type { TemplateConfig } from './config-form.js';
import { ConfigForm } from './config-form.js';

export interface ValidationRules {
  /** Maximum server name length */
  maxNameLength?: number;
  /** Minimum/max player capacity */
  minPlayers?: number;
  maxPlayers?: number;
  /** Allowed game modes */
  allowedGameModes?: string[];
  /** Allowed maps */
  allowedMaps?: string[];
  /** Max tick rate */
  maxTickRate?: number;
  /** Require password */
  requirePassword?: boolean;
}

/** Default validation rules */
export const DEFAULT_RULES: ValidationRules = {
  maxNameLength: 64,
  minPlayers: 1,
  maxPlayers: 1024,
  allowedGameModes: ['deathmatch', 'teamdeathmatch', 'capturetheflag', 'domination', 'survival'],
  maxTickRate: 120,
  requirePassword: false,
};

/** Validate a server config against rules */
export function validateServerConfig(
  config: TemplateConfig,
  rules: ValidationRules = DEFAULT_RULES,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Name validation
  if (!config.serverName || config.serverName.trim().length === 0) {
    errors.push('Server name is required');
  } else if (config.serverName.length > (rules.maxNameLength ?? 64)) {
    errors.push(`Server name must be ${rules.maxNameLength} characters or less`);
  }

  // Player capacity
  if (!Number.isInteger(config.maxPlayers)) {
    errors.push('Max players must be an integer');
  } else if (config.maxPlayers < (rules.minPlayers ?? 1)) {
    errors.push(`Max players must be at least ${rules.minPlayers}`);
  } else if (config.maxPlayers > (rules.maxPlayers ?? 1024)) {
    errors.push(`Max players must not exceed ${rules.maxPlayers}`);
  }

  // Game mode
  if (rules.allowedGameModes && !rules.allowedGameModes.includes(config.gameMode)) {
    errors.push(`Invalid game mode: ${config.gameMode}`);
  }

  // Tick rate
  if (!Number.isInteger(config.tickRate)) {
    errors.push('Tick rate must be an integer');
  } else if (config.tickRate > (rules.maxTickRate ?? 120)) {
    errors.push(`Tick rate must not exceed ${rules.maxTickRate}`);
  }

  // Password
  if (rules.requirePassword && (!config.password || config.password.length === 0)) {
    errors.push('Password is required');
  }

  return { valid: errors.length === 0, errors };
}

/** Validate a batch of configs */
export function validateBatch(
  configs: TemplateConfig[],
  rules: ValidationRules = DEFAULT_RULES,
): Map<number, { valid: boolean; errors: string[] }> {
  const results = new Map<number, { valid: boolean; errors: string[] }>();
  configs.forEach((config, index) => {
    results.set(index, validateServerConfig(config, rules));
  });
  return results;
}
