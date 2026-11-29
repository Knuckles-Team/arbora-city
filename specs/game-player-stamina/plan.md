# GAME-PLAYER-STAMINA — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Stamina system manages player stamina. The system handles stamina depletion on actions, stamina regeneration over time, stamina-based actions, and stamina display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Mechanics. HUD system.
- **Storage**: In-memory player state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Mechanics subsystem.
- **Performance Goals**: Stamina update within one frame.
- **Constraints**: Simple stamina at MVP. No complex action costs.
- **Scale/Scope**: One stamina pool per player.

## Project Structure

```
src/player/stamina/
├── deplete.ts            # Stamina depletion (new)
├── regen.ts              # Stamina regeneration (new)
├── check.ts              # Availability check (new)
├── display.ts            # Stamina display (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Stamina must compile. Bar must be accurate.

## Production caller chain

Entry: `src/player/stamina/deplete.ts`. Used by mechanics.

## Cross-repo seams

None.
