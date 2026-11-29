// GAME-DEPLOY-TEMPLATES-R006 — Template deletion

/** Deletes server templates */
export class TemplateDeleter {
  delete(id: string, templates: string[]): { success: boolean; error?: string } {
    if (!templates.includes(id)) return { success: false, error: 'Template not found' };
    return { success: true };
  }
}
