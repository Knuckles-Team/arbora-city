# GAME-FPS-SHOOTING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

FPS shooting provides first-person weapon mechanics. The system handles raycasting, hit detection, ammunition management, and weapon switching.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: FPS controls. Physics engine. Audio system.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Combat subsystem.
- **Performance Goals**: Shot processing within one hundred milliseconds.
- **Constraints**: No hit-scan at MVP. Simple raycasting only.
- **Scale/Scope**: Up to four weapons equipped at once.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/fps/shooting/
├── fire.ts               # Weapon firing (new)
├── raycast.ts            # Ray casting (new)
├── hit.ts                # Hit detection (new)
├── damage.ts             # Damage application (new)
├── ammo.ts               # Ammo tracking (new)
├── switch.ts             # Weapon switching (new)
├── reload.ts             # Weapon reload (new)
├── empty.ts              # Empty detection (new)
├── spread.ts             # Weapon spread (new)
├── recoil.ts             # Weapon recoil (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Shooting must compile. Raycasting must be deterministic.

## Production caller chain

Entry: `src/fps/shooting/fire.ts`. Called from FPS controls.

## Cross-repo seams

None.
