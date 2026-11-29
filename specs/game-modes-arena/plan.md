# GAME-MODES-ARENA — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Arena mode implements fast-paced arena combat. The system handles arena layouts, weapon spawn points, player spawn points, and arena respawn mechanics.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Shooting. Weapons.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple arena layouts at MVP. No dynamic level generation.
- **Scale/Scope**: Up to sixteen players per arena session.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modes/arena/
├── load.ts               # Arena loading (new)
├── spawn.ts              # Arena spawn (new)
├── weapons.ts            # Weapon spawn (new)
├── respawn.ts            # Arena respawn (new)
├── stats.ts              # Arena stats (new)
├── end.ts                # Match end (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Arena must compile. Map loading must work.

## Production caller chain

Entry: `src/game/modes/arena/load.ts`. Arena mode used by multiplayer sessions.

## Cross-repo seams

None.
