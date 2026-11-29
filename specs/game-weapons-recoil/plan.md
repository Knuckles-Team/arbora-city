# GAME-WEAPONS-RECOIL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Recoil system manages weapon recoil. The system handles recoil force application, recoil pattern definition, recoil recovery over time, and recoil reduction from attachments.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons damage. Animations.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Recoil update within one frame.
- **Constraints**: Simple recoil at MVP. No complex patterns.
- **Scale/Scope**: All weapons have recoil.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/recoil/
├── force.ts              # Recoil force (new)
├── pattern.ts            # Recoil pattern (new)
├── recover.ts            # Recovery (new)
├── reduce.ts             # Recoil reduction (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Recoil must compile. Camera must be smooth.

## Production caller chain

Entry: `src/game/weapons/recoil/force.ts`. Used by weapons damage.

## Cross-repo seams

None.
