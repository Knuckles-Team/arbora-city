# GAME-WEAPONS-RELOAD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Reload system manages all weapon reload mechanics. The system handles reload timing, animation state, partial reloads, quick reloads, and reload interrupts.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: FPS shooting. Animation system.
- **Storage**: In-memory reload state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Reload start within one hundred milliseconds.
- **Constraints**: Simple reload animation at MVP. No full animation system.
- **Scale/Scope**: All weapon types have reload behavior.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/reload/
├── start.ts              # Reload start (new)
├── interrupt.ts          # Reload interrupt (new)
├── quick.ts              # Quick reload (new)
├── progress.ts           # Reload progress (new)
├── complete.ts           # Reload complete (new)
├── noammo.ts             # Empty ammo (new)
├── anim.ts               # Reload animation (new)
├── sound.ts              # Reload sound (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Reload must compile. Animation state must be accurate.

## Production caller chain

Entry: `src/game/weapons/reload/start.ts`. Called by FPS shooting.

## Cross-repo seams

None.
