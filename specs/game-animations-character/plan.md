# GAME-ANIMATIONS-CHARACTER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Character animation system manages movement and action animations. The system handles walking, running, jumping, crouching, swimming, and interaction animations.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Animation core. FPS controls.
- **Storage**: In-memory animation data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Animation subsystem.
- **Performance Goals**: Animation update within one frame.
- **Constraints**: Simple locomotion at MVP. No complex blending.
- **Scale/Scope**: Up to fifty character action animations.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/animations/character/
├── walk.ts               # Walk animation (new)
├── run.ts                # Run animation (new)
├── jump.ts               # Jump animation (new)
├── crouch.ts             # Crouch animation (new)
├── swim.ts               # Swim animation (new)
├── prone.ts              # Prone animation (new)
├── aim.ts                # Aim animation (new)
├── interact.ts           # Interact animation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Animations must compile. Locomotion must feel natural.

## Production caller chain

Entry: `src/game/animations/character/walk.ts`. Called from character controller.

## Cross-repo seams

None.
