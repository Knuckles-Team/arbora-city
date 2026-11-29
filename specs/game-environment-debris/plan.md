# GAME-ENVIRONMENT-DEBRIS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Debris system manages environmental debris. The system handles debris type definitions, debris placement in the world, and debris interaction (walking through, moving).

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment seasons. Physics engine.
- **Storage**: In-memory environment state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Debris update within one frame.
- **Constraints**: Simple debris at MVP.
- **Scale/Scope**: Up to two hundred debris instances.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/debris/
├── define.ts             # Debris type (new)
├── place.ts              # Debris placement (new)
├── anim.ts               # Debris animation (new)
├── interact.ts           # Debris interaction (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Debris must compile. Animation must be smooth.

## Production caller chain

Entry: `src/game/environment/debris/define.ts`. Used by environment.

## Cross-repo seams

None.
