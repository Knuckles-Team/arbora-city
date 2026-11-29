// GAME-DEPLOY-TEMPLATES-R001 — Server template definitions

export interface ServerTemplate {
  id: string;
  name: string;
  description: string;
  /** Game mode */
  gameMode: string;
  /** Player count preset */
  maxPlayers: number;
  /** Map name */
  mapName: string;
  /** Difficulty */
  difficulty: string;
  /** Deployment region */
  region: string;
  /** Custom config overrides */
  config: Record<string, string | number>;
}

/** Manages server templates */
export class TemplateManager {
  private templates = new Map<string, ServerTemplate>();

  /** Define a template */
  define(template: Omit<ServerTemplate, 'id'>): ServerTemplate {
    const full: ServerTemplate = { ...template, id: `tpl-${Date.now()}` };
    this.templates.set(full.id, full);
    return full;
  }

  /** Get a template by ID */
  get(id: string): ServerTemplate | undefined { return this.templates.get(id); }
  /** Get all templates */
  getAll(): ServerTemplate[] { return Array.from(this.templates.values()); }
  /** Delete a template */
  delete(id: string): boolean { return this.templates.delete(id); }
  get count(): number { return this.templates.size; }
}
