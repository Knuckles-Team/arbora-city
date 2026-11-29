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

## Project Structure

```
src/modes/arena/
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

Entry: `src/modes/arena/load.ts`. Arena mode used by multiplayer sessions.

## Cross-repo seams

None.
