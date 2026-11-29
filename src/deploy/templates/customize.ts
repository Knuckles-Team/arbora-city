// GAME-DEPLOY-TEMPLATES-R003 — Template customization

import type { ServerTemplate } from './define.js';

export interface TemplateCustomization {
  gameMode?: string;
  maxPlayers?: number;
  mapName?: string;
  region?: string;
  config?: Record<string, string | number>;
}

/** Customizes a template before deployment */
export class TemplateCustomizer {
  /** Apply customizations */
  customize(template: ServerTemplate, updates: TemplateCustomization): ServerTemplate {
    return { ...template, ...updates, config: { ...template.config, ...updates.config } };
  }
}
