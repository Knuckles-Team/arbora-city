// GAME-DEPLOY-TEMPLATES-R005 — Template duplication

import type { ServerTemplate } from './define.js';

/** Duplicates a template for modification */
export class TemplateDuplicator {
  /** Duplicate a template */
  duplicate(template: ServerTemplate, newName: string): ServerTemplate {
    return { ...template, id: `tpl-${Date.now()}`, name: newName };
  }
}
