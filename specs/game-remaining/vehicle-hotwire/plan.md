# GAME-VEHICLE-HOTWIRE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Hotwire system manages vehicle hotwiring. The system handles hotwire interaction, hotwire success chance, hotwire tools, and hotwire progress.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle theft. Item system.
- **Storage**: In-memory hotwire state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Hotwire attempt within two seconds.
- **Constraints**: Simple success chance at MVP. No complex mini-game.
- **Scale/Scope**: All vehicles can be hotwired.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle-hotwire/
├── initiate.ts           # Initiation (new)
├── track.ts              # Progress (new)
├── complete.ts           # Completion (new)
├── fail.ts               # Failure (new)
├── tool.ts               # Tool use (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Hotwire must compile. Progress must be smooth.

## Production caller chain

Entry: `src/vehicle-hotwire/initiate.ts`. Used by vehicle theft.

## Cross-repo seams

None.
