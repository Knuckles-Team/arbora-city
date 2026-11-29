// GAME-DEPLOY-TEMPLATES-R001 — Define a server template
// GAME-DEPLOY-TEMPLATES-R002 — Select a template
// GAME-DEPLOY-TEMPLATES-R003 — Customize a template
// GAME-DEPLOY-TEMPLATES-R004 — Deploy from template
// GAME-DEPLOY-TEMPLATES-R005 — Duplicate a template
// GAME-DEPLOY-TEMPLATES-R006 — Delete a template

export { TemplateManager, type ServerTemplate } from './define.js';
export { TemplateSelector } from './select.js';
export { TemplateCustomizer, type TemplateCustomization } from './customize.js';
export { TemplateDeployer } from './deploy.js';
export { TemplateDuplicator } from './duplicate.js';
export { TemplateDeleter } from './delete.js';
