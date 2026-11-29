# GAME-MODES-TDM — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Team deathmatch mode implements TDM gameplay. The system handles team assignment, team scoring, teamwork, and team-based objectives.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Shooting. Combat.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple team system at MVP. No complex formations.
- **Scale/Scope**: Up to sixteen players per team (thirty-two total).

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modes/tdm/
├── start.ts              # Mode start (new)
├── assign.ts             # Team assignment (new)
├── kills.ts              # Team kill tracking (new)
├── scores.ts             # Team scores (new)
├── spawn.ts              # Team spawn (new)
├── chat.ts               # Team chat (new)
├── end.ts                # Match end (new)
├── scoreboard.ts         # Scoreboard (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

TDM must compile. Teams must be assigned correctly.

## Production caller chain

Entry: `src/game/modes/tdm/start.ts`. TDM mode used by multiplayer sessions.

## Cross-repo seams

None.
