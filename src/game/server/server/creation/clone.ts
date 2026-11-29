// GAME-SERVER-CREATION-R009 — Clone a server

import type { TemplateConfig } from './config-form.js';
import { ConfigForm } from './config-form.js';

export interface CloneResult {
  /** Whether cloning succeeded */
  success: boolean;
  /** New server config */
  config?: TemplateConfig;
  /** Cloned template ID, if from a template */
  templateId?: string;
  /** Error message */
  error?: string;
}

/** Server cloner — creates clones of existing server configs or templates */
export class ServerCloner {
  /** Clone a template with optional suffix */
  static cloneTemplate(
    template: { id: string; name: string; description: string },
    suffix: string = '_copy',
  ): CloneResult {
    const newId = `clone_${Date.now()}`;
    const config: TemplateConfig = {
      templateId: newId,
      serverName: `${template.name}${suffix}`,
      maxPlayers: 32,
      gameMode: template.name.toLowerCase().includes('death') ? 'deathmatch' : 'survival',
      mapName: 'default_map',
      difficulty: 'normal',
      tickRate: 60,
      public: true,
      password: '',
      region: 'us-east',
      custom: {},
    };
    return { success: true, config, templateId: newId };
  }

  /** Clone an existing config */
  static cloneConfig(baseConfig: TemplateConfig, suffix: string = '_copy'): CloneResult {
    const cloned = ConfigForm.clone(baseConfig);
    cloned.serverName = `${baseConfig.serverName}${suffix}`;
    cloned.templateId = `clone_${Date.now()}`;
    return { success: true, config: cloned };
  }
}
