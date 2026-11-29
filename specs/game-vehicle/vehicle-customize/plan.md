# GAME-VEHICLE-CUSTOMIZE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vehicle customization system manages vehicle appearance. The system handles paint colors, decal placement, accessory addition, and customization preview.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle system. Rendering engine.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Customization update within one second.
- **Constraints**: Simple customization at MVP. No full body kits.
- **Scale/Scope**: Up to fifty paint colors.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/customize/
├── paint.ts              # Paint change (new)
├── decal.ts              # Decal addition (new)
├── accessory.ts          # Accessory addition (new)
├── preview.ts            # Customization preview (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Customization must compile. Changes must be visible.

## Production caller chain

Entry: `src/vehicle/customize/paint.ts`. Used by vehicle system.

## Cross-repo seams

None.
