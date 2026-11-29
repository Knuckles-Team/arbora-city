# GAME-NPC-CALL-HELP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Call for help system manages NPC distress calls. The system handles distress sound playback, help request targeting nearby NPCs, and NPC reinforcement spawning.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Audio system. NPC spawning.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Response within one second.
- **Constraints**: Simple call at MVP.
- **Scale/Scope**: Up to ten NPCs can respond.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/call-help/
├── play.ts               # Distress sound (new)
├── target.ts             # NPC targeting (new)
├── spawn.ts              # Reinforcement spawn (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Call for help must compile. Response must work.

## Production caller chain

Entry: `src/game/npc/call-help/play.ts`. Used by NPC AI.

## Cross-repo seams

None.
