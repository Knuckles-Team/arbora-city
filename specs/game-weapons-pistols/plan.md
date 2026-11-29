# GAME-WEAPONS-PISTOLS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Pistol system manages all pistol-type weapons. The system handles pistol damage, fire rate, reload speed, magazine capacity, attachments, and recoil patterns for each pistol type.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. FPS shooting.
- **Storage**: In-memory weapon definitions.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Pistol fire response within one hundred milliseconds.
- **Constraints**: Simple ballistics model at MVP. No projectile physics.
- **Scale/Scope**: Up to twenty pistol types with three attachment slots each.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/pistols/
├── define.ts             # Pistol definition (new)
├── switch.ts             # Pistol switch (new)
├── fire.ts               # Pistol fire (new)
├── reload.ts             # Pistol reload (new)
├── attachments.ts        # Pistol attachments (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Pistols must compile. Ballistics must be deterministic.

## Production caller chain

Entry: `src/game/weapons/pistols/define.ts`. Weapon definitions used by FPS shooting.

## Cross-repo seams

None.
