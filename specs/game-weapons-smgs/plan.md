# GAME-WEAPONS-SMGS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

SMG system manages all submachine gun-type weapons. The system handles SMG damage, fire rate, magazine capacity, mobility, and attachments.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. FPS shooting.
- **Storage**: In-memory weapon definitions.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: SMG fire response within one hundred milliseconds.
- **Constraints**: Simple ballistics model.
- **Scale/Scope**: Up to fifteen SMG types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/smgs/
├── define.ts             # SMG definition (new)
├── switch.ts             # SMG switch (new)
├── fire.ts               # SMG fire (new)
├── reload.ts             # SMG reload (new)
├── attachments.ts        # SMG attachments (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

SMGs must compile. Ballistics must be deterministic.

## Production caller chain

Entry: `src/game/weapons/smgs/define.ts`. Weapon definitions used by FPS shooting.

## Cross-repo seams

None.
