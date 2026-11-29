# GAME-MODDING-VALIDATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Mod validation system manages mod file integrity. The system handles mod file format validation, security permission checking, and mod version compatibility checking.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Modding loading.
- **Storage**: In-memory mod state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Modding subsystem.
- **Performance Goals**: Validate within one second.
- **Constraints**: Simple validation at MVP. No signature checking.
- **Scale/Scope**: All mods are validated.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modding/validation/
├── format.ts             # Format validation (new)
├── security.ts           # Security check (new)
├── version.ts            # Version check (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Validation must compile. Security must be enforced.

## Production caller chain

Entry: `src/game/modding/validation/format.ts`. Used by modding.

## Cross-repo seams

None.
