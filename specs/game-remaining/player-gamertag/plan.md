# GAME-PLAYER-GAMERTAG — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Player name system manages unique display names. The system handles name uniqueness checking, name generation suggestions, and name formatting with colors and symbols.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player authentication.
- **Storage**: In-memory name registry.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Name subsystem.
- **Performance Goals**: Name check within one hundred milliseconds.
- **Constraints**: No AI name generation at MVP. Simple algorithmic generation only.
- **Scale/Scope**: Up to one million unique names.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/gamertag/
├── check.ts              # Name availability (new)
├── register.ts           # Name registration (new)
├── suggest.ts            # Name suggestion (new)
├── format.ts             # Name formatting (new)
├── change.ts             # Name change (new)
├── validate.ts           # Content validation (new)
├── policy.ts             # Name policy (new)
├── conflict.ts           # Conflict resolution (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Name system must compile. Uniqueness must be enforced.

## Production caller chain

Entry: `src/gamertag/check.ts`. Called from profile creation.

## Cross-repo seams

None.
