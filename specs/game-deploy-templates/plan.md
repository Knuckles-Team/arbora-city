# GAME-DEPLOY-TEMPLATES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Deploy templates provide pre-configured server setups. The system includes game mode templates, player count presets, and geographic deployment profiles.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Deploy automation.
- **Storage**: Template definitions stored in game repo.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Template subsystem.
- **Performance Goals**: Template deploy within thirty seconds.
- **Constraints**: Templates are game-defined. No user templates at MVP.
- **Scale/Scope**: Up to twenty predefined templates.

## Project Structure

```
src/deploy/templates/
├── define.ts             # Template definition (new)
├── select.ts             # Template selection (new)
├── customize.ts          # Customization (new)
├── deploy.ts             # Template deploy (new)
├── duplicate.ts          # Template duplication (new)
├── delete.ts             # Template deletion (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Templates must compile. Deploy from template must work.

## Production caller chain

Entry: `src/deploy/templates/define.ts`. Called from deploy automation.

## Cross-repo seams

None.
