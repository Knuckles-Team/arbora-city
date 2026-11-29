# GAME-ITEMS-HEALTH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Health system manages all health-related items. The system handles health pack types, healing amounts, health regeneration, and health display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. Damage system.
- **Storage**: In-memory health data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Health change within one hundred milliseconds.
- **Constraints**: Simple health items at MVP. No complex healing effects.
- **Scale/Scope**: Up to five health item types.

## Project Structure

```
src/items/health/
├── define.ts             # Health definition (new)
├── use.ts                # Health usage (new)
├── regen.ts              # Health regen (new)
├── hud.ts                # Health HUD (new)
├── cap.ts                # Health cap (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Health must compile. Regeneration must be smooth.

## Production caller chain

Entry: `src/items/health/define.ts`. Used by player stats.

## Cross-repo seams

None.
