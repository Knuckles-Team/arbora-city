// GAME-DEPLOY-TEMPLATES-R002 — Template selection

import type { ServerTemplate } from './define.js';

/** Selects templates for deployment */
export class TemplateSelector {
  /** Select a template by ID */
  select(id: string, templates: ServerTemplate[]): ServerTemplate | undefined {
    return templates.find((t) => t.id === id);
  }

  /** Select best template for a game mode */
  selectForGameMode(gameMode: string, templates: ServerTemplate[]): ServerTemplate | undefined {
    return templates.find((t) => t.gameMode === gameMode);
  }
}
