# GAME-MODES-BATTLE-ROYALE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Battle royale mode implements BR gameplay. The system handles zone shrinking, loot spawning, last-man-standing rules, and match progression.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Combat. Weapons.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple zone at MVP. No complex map generation.
- **Scale/Scope**: Up to one hundred players per BR match.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modes/battle-royale/
├── start.ts              # BR start (new)
├── zone.ts               # Zone spawning (new)
├── shrink.ts             # Zone shrinking (new)
├── damage.ts             # Zone damage (new)
├── loot.ts               # Loot spawn (new)
├── eliminate.ts          # Elimination (new)
├── end.ts                # Match end (new)
├── countdown.ts          # BR countdown (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

BR must compile. Zone mechanics must work.

## Production caller chain

Entry: `src/game/modes/battle-royale/start.ts`. BR mode used by multiplayer.

## Cross-repo seams

None.
