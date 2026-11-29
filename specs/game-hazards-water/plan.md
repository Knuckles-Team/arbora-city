# GAME-HAZARDS-WATER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Water hazard system manages water in the world. The system handles water zones, drowning mechanics, water damage, swim exhaustion, and water zones.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Physics engine. Damage system.
- **Storage**: In-memory water state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Hazard subsystem.
- **Performance Goals**: Water update within one frame.
- **Constraints**: Simple drowning at MVP. No realistic swimming.
- **Scale/Scope**: Water zones cover low-lying areas.

## Project Structure

```
src/hazards/water/
├── define.ts             # Water definition (new)
├── drown.ts              # Drowning (new)
├── damage.ts             # Drowning damage (new)
├── exhaust.ts            # Swimming exhaustion (new)
├── enter.ts              # Water entry (new)
├── render.ts             # Water rendering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Water must compile. Drowning must feel fair.

## Production caller chain

Entry: `src/hazards/water/define.ts`. Water hazard used by environment.

## Cross-repo seams

None.
