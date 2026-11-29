# GAME-PLAYER-EQUIPMENT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Equipment system manages loadouts with defined slots. The system handles equipment presets, loadout switching, and equipment slot constraints.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory.
- **Storage**: Cloud-stored loadout data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Equipment subsystem.
- **Performance Goals**: Loadout switch within one second.
- **Constraints**: No equipment sharing at MVP. Loadouts private to player.
- **Scale/Scope**: Up to ten loadout presets per player.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/equipment/
├── slots.ts              # Slot definition (new)
├── assign.ts             # Item assignment (new)
├── preset.ts             # Loadout presets (new)
├── switch.ts             # Loadout switching (new)
├── delete.ts             # Preset deletion (new)
├── validate.ts           # Compatibility check (new)
├── copy.ts               # Equipment copying (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Equipment must compile. Slot assignments must be validated.

## Production caller chain

Entry: `src/equipment/slots.ts`. Called from equipment UI.

## Cross-repo seams

None.
