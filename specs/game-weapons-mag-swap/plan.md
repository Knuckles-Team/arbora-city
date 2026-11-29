# GAME-WEAPONS-MAG-SWAP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Magazine swap system manages reloading animation. The system handles magazine swap animation, swap interruptibility, swap progress display, and swap timing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons magazine. Animations.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Swap within one second.
- **Constraints**: Simple swap at MVP. No complex reload.
- **Scale/Scope**: All weapons use magazine swap.

## Project Structure

```
src/weapons/mag-swap/
├── start.ts              # Swap start (new)
├── progress.ts           # Swap progress (new)
├── interrupt.ts          # Swap interrupt (new)
├── complete.ts           # Swap completion (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Mag swap must compile. Animation must work.

## Production caller chain

Entry: `src/weapons/mag-swap/start.ts`. Used by magazine.

## Cross-repo seams

None.
