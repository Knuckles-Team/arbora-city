# GAME-NPC-EMOTIONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Emotion system manages NPC emotional display. The system handles emotion states, emotion animations, emotion transitions, and emotion-based behavior changes.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Animations.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Emotion update within one second.
- **Constraints**: Simple emotions at MVP. No complex psychological simulation.
- **Scale/Scope**: Up to ten emotion states.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/emotions/
├── set.ts                # Emotion setting (new)
├── anim.ts               # Emotion animation (new)
├── transition.ts         # Emotion transition (new)
├── behavior.ts           # Emotion behavior (new)
├── indicator.ts          # Emotion indicator (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Emotions must compile. Animations must sync.

## Production caller chain

Entry: `src/game/npc/emotions/set.ts`. Used by NPC AI.

## Cross-repo seams

None.
