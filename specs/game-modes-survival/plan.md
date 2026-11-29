# GAME-MODES-SURVIVAL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Survival mode implements wave-based survival gameplay. The system handles wave generation, enemy spawning, difficulty scaling, and survival scoring.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Combat. NPC spawning.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple wave system at MVP. No complex enemy types.
- **Scale/Scope**: Up to thirty-two players per survival session.

## Project Structure

```
src/modes/survival/
├── start.ts              # Mode start (new)
├── wave.ts               # Wave spawning (new)
├── difficulty.ts         # Difficulty increase (new)
├── kills.ts              # Wave kill tracking (new)
├── complete.ts           # Wave completion (new)
├── eliminate.ts          # Elimination (new)
├── end.ts                # Run end (new)
├── stats.ts              # Survival stats (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Survival must compile. Wave system must work.

## Production caller chain

Entry: `src/modes/survival/start.ts`. Survival mode used by multiplayer sessions.

## Cross-repo seams

None.
