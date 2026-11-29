# GAME-WEAPONS-HEADSHOT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Headshot system manages headshot detection and effects. The system handles headshot hit detection, headshot damage multiplier application, and headshot kill marker display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons damage. HUD system.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Detection within one frame.
- **Constraints**: Simple headshot at MVP. No complex hitbox.
- **Scale/Scope**: All weapons can headshot.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/headshot/
├── detect.ts           # Headshot detection (new)
├── multiplier.ts       # Damage multiplier (new)
├── marker.ts           # Headshot marker (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Headshot must compile. Detection must work.

## Production caller chain

Entry: `src/game/weapons/headshot/detect.ts`. Used by damage.

## Cross-repo seams

None.
