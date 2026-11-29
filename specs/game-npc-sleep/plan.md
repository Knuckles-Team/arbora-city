# GAME-NPC-SLEEP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

NPC sleep system manages NPC rest cycles. The system handles sleep schedules, bedroom assignment, sleep animation, sleep interruption, and wake-up.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Building interiors.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Sleep transition within one second.
- **Constraints**: Simple sleep at MVP. No complex rest requirements.
- **Scale/Scope**: All NPCs sleep at night.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/sleep/
├── assign.ts             # Bedroom assignment (new)
├── sleep.ts              # Sleep initiation (new)
├── animate.ts            # Sleep animation (new)
├── wake.ts               # Wake-up (new)
├── interrupt.ts          # Sleep interrupt (new)
├── navigate.ts           # Bed navigation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Sleep must compile. Navigation must work.

## Production caller chain

Entry: `src/game/npc/sleep/assign.ts`. Sleep used by NPC AI.

## Cross-repo seams

None.
