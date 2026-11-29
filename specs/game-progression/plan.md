# GAME-PROGRESSION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Progression system tracks player experience and level. The system handles XP gain, level-up events, level requirements, and progression display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player profiles.
- **Storage**: Cloud-stored progression data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Progression subsystem.
- **Performance Goals**: Level calculation within one second.
- **Constraints**: No tiered progression at MVP. Single progression track only.
- **Scale/Scope**: Up to one hundred player levels.

## Project Structure

```
src/progression/
├── award.ts              # XP awarding (new)
├── calculate.ts          # Level calculation (new)
├── levelup.ts            # Level-up event (new)
├── progress.ts           # Progress display (new)
├── requirements.ts       # Level requirements (new)
├── rewards.ts            # Level rewards (new)
├── history.ts            # Level history (new)
├── reset.ts              # Progression reset (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Progression must compile. Level calculations must be accurate.

## Production caller chain

Entry: `src/progression/award.ts`. Called from game engine after actions.

## Cross-repo seams

None.
