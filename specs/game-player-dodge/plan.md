# GAME-PLAYER-DODGE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Dodge system manages dodge roll behavior. The system handles dodge roll input detection, dodge roll animation, dodge roll invincibility frames, and dodge roll cooldown.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Mechanics. Animations.
- **Storage**: In-memory player state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Mechanics subsystem.
- **Performance Goals**: Dodge response within one hundred milliseconds.
- **Constraints**: Simple dodge at MVP. No directional dodge.
- **Scale/Scope**: One dodge per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/player/dodge/
├── input.ts              # Input detection (new)
├── anim.ts               # Dodge animation (new)
├── invincible.ts         # Invincibility (new)
├── cooldown.ts           # Cooldown (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Dodge must compile. Animation must sync.

## Production caller chain

Entry: `src/game/player/dodge/input.ts`. Used by mechanics.

## Cross-repo seams

None.
