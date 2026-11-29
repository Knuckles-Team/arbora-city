# GAME-MODES-CTF — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Capture the flag mode implements CTF gameplay. The system handles flag pickup, flag carry, flag return, flag drops, and scoring.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Combat.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple flag mechanics at MVP. No complex base layouts.
- **Scale/Scope**: Up to sixteen players per team (thirty-two total).

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modes/ctf/
├── start.ts              # Mode start (new)
├── place.ts              # Flag placement (new)
├── pickup.ts             # Flag pickup (new)
├── carry.ts              # Flag carrying (new)
├── drop.ts               # Flag drop (new)
├── return.ts             # Flag return (new)
├── reset.ts              # Flag reset (new)
├── end.ts                # Match end (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

CTF must compile. Flag mechanics must work.

## Production caller chain

Entry: `src/game/modes/ctf/start.ts`. CTF mode used by multiplayer sessions.

## Cross-repo seams

None.
