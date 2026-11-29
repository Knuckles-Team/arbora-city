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

## Project Structure

```
src/modes/defense/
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

Entry: `src/modes/defense/start.ts`. Used by multiplayer sessions.

## Cross-repo seams

None.
