# GAME-NPC-SCHEDULE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

NPC schedule system manages daily routines for NPCs. The system handles work schedules, shift assignments, daily routines, and schedule changes.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Time system.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Schedule update within one second.
- **Constraints**: Simple schedule at MVP. No complex shift patterns.
- **Scale/Scope**: All NPCs have daily schedules.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/schedule/
├── define.ts             # Schedule definition (new)
├── work.ts               # Work location (new)
├── navigate.ts           # Schedule navigation (new)
├── time.ts               # Schedule timing (new)
├── skip.ts               # Schedule skip (new)
├── randomize.ts          # Schedule randomization (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Schedule must compile. Navigation must work.

## Production caller chain

Entry: `src/game/npc/schedule/define.ts`. Schedule used by NPC AI.

## Cross-repo seams

None.
