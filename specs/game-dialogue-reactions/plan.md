# GAME-DIALOGUE-REACTIONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Reaction system manages NPC responses in dialogue. The system handles mood tracking, reaction selection, and response variation based on context.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Dialogue trees. NPC AI.
- **Storage**: In-memory NPC mood data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Dialogue subsystem.
- **Performance Goals**: Reaction selection within one hundred milliseconds.
- **Constraints**: Simple mood system at MVP. No complex personality models.
- **Scale/Scope**: All NPCs have mood tracking.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/dialogue/reactions/
├── mood.ts               # Mood tracking (new)
├── select.ts             # Reaction selection (new)
├── modify.ts             # Mood modification (new)
├── display.ts            # Reaction display (new)
├── animation.ts          # Reaction animation (new)
├── sound.ts              # Reaction sound (new)
├── decay.ts              # Mood decay (new)
├── mood-dialogue.ts      # Mood-based dialogue (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Reactions must compile. Mood system must be consistent.

## Production caller chain

Entry: `src/game/dialogue/reactions/mood.ts`. Mood tracking used by all NPC dialogue.

## Cross-repo seams

None.
