# GAME-WEAPONS-WORLD-MODEL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

World model system manages weapon rendering in the world. The system handles world model placement, aiming model switching, idle weapon animation, and weapon collision with world.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. Rendering engine.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple world model at MVP.
- **Scale/Scope**: One weapon world model per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/world-model/
├── render.ts             # Weapon model rendering (new)
├── aiming.ts             # Aiming model (new)
├── idle.ts               # Idle animation (new)
├── collision.ts          # Collision check (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

World model must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/weapons/world-model/render.ts`. Used by weapons.

## Cross-repo seams

None.
