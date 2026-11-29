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

## Project Structure

```
src/player/dodge/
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

Entry: `src/player/dodge/input.ts`. Used by mechanics.

## Cross-repo seams

None.
