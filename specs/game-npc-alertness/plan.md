# GAME-NPC-ALERTNESS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Alertness system manages NPC alert states. The system handles alert levels, state transitions, alert behavior changes, and alert return to calm.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Perception.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Alert update within one second.
- **Constraints**: Simple states at MVP. No complex alert trees.
- **Scale/Scope**: All NPCs have alert states.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/alertness/
├── calm.ts               # Calm state (new)
├── alert.ts              # Alert state (new)
├── suspicious.ts         # Suspicious state (new)
├── trans-calms-alert.ts  # Transition (new)
├── return.ts             # Return to calm (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Alertness must compile. Transitions must work.

## Production caller chain

Entry: `src/game/npc/alertness/calm.ts`. Used by NPC AI.

## Cross-repo seams

None.
