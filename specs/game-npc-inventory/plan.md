# GAME-NPC-INVENTORY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

NPC inventory system manages NPC carried items. The system handles NPC item lists, NPC equipment, loot drops on death, and NPC item searches.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Player inventory.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Inventory operation within one second.
- **Constraints**: Simple inventory at MVP. No complex loot tables.
- **Scale/Scope**: All NPCs can carry items.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/inventory/
├── equip.ts              # Equipping (new)
├── drop.ts               # Dropping (new)
├── loot.ts               # Looting (new)
├── search.ts             # Searching (new)
├── variety.ts            # Item variety (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Inventory must compile. Loot must work.

## Production caller chain

Entry: `src/game/npc/inventory/equip.ts`. Used by NPC AI.

## Cross-repo seams

None.
