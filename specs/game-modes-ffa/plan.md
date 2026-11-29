# GAME-MODES-FFA — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Free-for-all mode implements FFA gameplay. The system handles player vs player scoring, elimination rules, respawn mechanics, and final standings.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Shooting. Combat.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple scoring at MVP. No complex rules.
- **Scale/Scope**: Up to thirty-two players per FFA session.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modes/ffa/
├── start.ts              # Mode start (new)
├── kills.ts              # Kill tracking (new)
├── deaths.ts             # Death tracking (new)
├── spawn.ts              # Player spawn (new)
├── eliminate.ts          # Elimination (new)
├── respawn.ts            # Respawn (new)
├── end.ts                # Match end (new)
├── scoreboard.ts         # Scoreboard (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

FFA must compile. Scoring must be accurate.

## Production caller chain

Entry: `src/game/modes/ffa/start.ts`. FFA mode used by multiplayer sessions.

## Cross-repo seams

None.
