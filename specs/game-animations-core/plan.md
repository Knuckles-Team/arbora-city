# GAME-ANIMATIONS-CORE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Animation system manages all character animations. The system handles animation states, blend trees, animation events, and animation layering.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: FPS controls. Rendering engine.
- **Storage**: In-memory animation data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Animation subsystem.
- **Performance Goals**: Animation transition within one hundred sixty milliseconds.
- **Constraints**: Simple animation system at MVP. No full motion capture support.
- **Scale/Scope**: Up to two hundred character animations.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/animations/core/
├── play.ts               # Animation play (new)
├── stop.ts               # Animation stop (new)
├── blend.ts              # Animation blend (new)
├── event.ts              # Animation event (new)
├── layer.ts              # Animation layer (new)
├── state.ts              # Animation state (new)
├── loop.ts               # Animation loop (new)
├── fade.ts               # Animation fade (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Animations must compile. Transitions must be smooth.

## Production caller chain

Entry: `src/game/animations/core/play.ts`. Called from character controller.

## Cross-repo seams

None.
