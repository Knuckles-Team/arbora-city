# GAME-NPC-DIALOGUE-COMBAT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Combat dialogue system manages NPC combat speech. The system handles alert calls, attack commands, retreat calls, banter, and combat mood response.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Dialogue system. Combat system.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Dialogue play within one hundred milliseconds.
- **Constraints**: Simple dialogue at MVP. No contextual awareness.
- **Scale/Scope**: All NPCs have combat dialogue.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/dialogue/combat/
├── alert.ts              # Combat alert (new)
├── attack.ts             # Attack command (new)
├── retreat.ts            # Retreat call (new)
├── banter.ts             # Combat banter (new)
├── death.ts              # Death cry (new)
├── random.ts             # Random selection (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Dialogue must compile. Speech must be clear.

## Production caller chain

Entry: `src/game/npc/dialogue/combat/alert.ts`. Used by NPC AI.

## Cross-repo seams

None.
