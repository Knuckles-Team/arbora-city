# GAME-MODDING-API — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Modding API system manages the modding interface. The system handles mod API hook definitions, mod scripting interface, mod data access permissions, and mod event system.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Game engine.
- **Storage**: In-memory mod state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Modding subsystem.
- **Performance Goals**: Hook execution within one second.
- **Constraints**: Simple API at MVP. No complex sandbox.
- **Scale/Scope**: Up to twenty mods active.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modding/api/
├── hooks.ts              # API hooks (new)
├── execute.ts            # Code execution (new)
├── access.ts             # Data access (new)
├── events.ts             # Event system (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

API must compile. Hooks must be secure.

## Production caller chain

Entry: `src/game/modding/api/hooks.ts`. Used by modding.

## Cross-repo seams

None.
