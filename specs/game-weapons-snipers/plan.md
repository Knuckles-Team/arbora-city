# GAME-WEAPONS-SNIPERS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Sniper system manages all sniper rifle-type weapons. The system handles scope mechanics, long-range ballistics, bolt-action animation, and attachments.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. FPS shooting. Camera.
- **Storage**: In-memory weapon definitions.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Sniper scope response within one hundred milliseconds.
- **Constraints**: Simple drop-off ballistics model.
- **Scale/Scope**: Up to ten sniper types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/snipers/
├── define.ts             # Sniper definition (new)
├── switch.ts             # Sniper switch (new)
├── fire.ts               # Sniper fire (new)
├── reload.ts             # Sniper reload (new)
├── scope.ts              # Sniper scope (new)
├── bolt.ts               # Bolt action (new)
├── ballistics.ts         # Bullet drop (new)
├── attachments.ts        # Sniper attachments (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Snipers must compile. Scope mechanics must work with camera system.

## Production caller chain

Entry: `src/game/weapons/snipers/define.ts`. Weapon definitions used by FPS shooting.

## Cross-repo seams

None.
