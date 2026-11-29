# GAME-GAMEMODE-SPECTATE-JOIN — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Spectate join system manages spectator entry into a match. The system handles spectator join request, spectator list display, and spectator camera controls.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Spectate system. Multiplayer sessions.
- **Storage**: In-memory session state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Spectate subsystem.
- **Performance Goals**: Join within two seconds.
- **Constraints**: Simple spectate at MVP. No advanced spectator tools.
- **Scale/Scope**: Up to ten spectators per match.

## Project Structure

```
src/gamemode/spectate-join/
├── join.ts               # Spectator join (new)
├── list.ts               # Spectator list (new)
├── switch.ts             # Target switching (new)
├── free.ts               # Free camera (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Join must compile. Camera switching must work.

## Production caller chain

Entry: `src/gamemode/spectate-join/join.ts`. Used by spectate.

## Cross-repo seams

None.
