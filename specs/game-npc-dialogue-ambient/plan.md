# GAME-NPC-DIALOGUE-AMBIENT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Ambient dialogue system manages NPC background conversations. The system handles ambient dialogue trees, random idle chatter, nearby NPC conversations, and ambient speech timing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Dialogue trees. NPC AI.
- **Storage**: In-memory dialogue state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Dialogue subsystem.
- **Performance Goals**: Dialogue play within one second.
- **Constraints**: Simple idle chatter at MVP. No full conversation simulation.
- **Scale/Scope**: Up to one hundred ambient dialogue types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/dialogue/ambient/
├── define.ts             # Definition (new)
├── play.ts               # Play (new)
├── nearby.ts             # Nearby conversation (new)
├── random.ts             # Random selection (new)
├── cooldown.ts           # Cooldown (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Dialogue must compile. Chatter must be natural.

## Production caller chain

Entry: `src/game/dialogue/ambient/define.ts`. Used by NPC AI.

## Cross-repo seams

None.
