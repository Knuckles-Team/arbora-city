# GAME-MODES-DEFENSE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Defense mode implements base defense gameplay. The system handles wave-based enemy attacks, base defense, turret deployment, and defense scoring.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Combat. NPC spawning.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple defense at MVP. No complex base layouts.
- **Scale/Scope**: Up to thirty-two players per defense session.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modes/defense/
├── start.ts              # Defense start (new)
├── base.ts               # Base definition (new)
├── wave.ts               # Enemy spawn (new)
├── turret.ts             # Turret deployment (new)
├── health.ts             # Base health (new)
├── end.ts                # Defense end (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Defense must compile. Waves must spawn correctly.

## Production caller chain

Entry: `src/game/modes/defense/start.ts`. Used by multiplayer sessions.

## Cross-repo seams

None.
