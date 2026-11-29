# GAME-WANTED-LEVELS-DETAIL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Wanted level system manages wanted level state. The system handles wanted level display, wanted level effects on NPCs, wanted level decay, and wanted level bounty.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Game mechanics core. Police system.
- **Storage**: In-memory wanted state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Mechanics subsystem.
- **Performance Goals**: Wanted update within one second.
- **Constraints**: Simple display at MVP. No complex bounty system.
- **Scale/Scope**: Five wanted levels.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/mechanics/wanted/
├── set.ts                # Wanted set (new)
├── stars.ts              # Star display (new)
├── spawn.ts              # Wanted NPC spawn (new)
├── decay.ts              # Wanted decay (new)
├── bust.ts               # Player capture (new)
├── pay.ts                # Fine payment (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Wanted must compile. Display must be clear.

## Production caller chain

Entry: `src/game/mechanics/wanted/set.ts`. Used by game mechanics.

## Cross-repo seams

None.
