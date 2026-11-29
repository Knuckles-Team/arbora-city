# GAME-NPC-COMBAT-ALERT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Combat alert system manages NPC awareness of combat. The system handles combat alert triggering, alert broadcasting to nearby NPCs, and alert response behavior.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. NPC alertness.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Alert within one second.
- **Constraints**: Simple alert at MVP.
- **Scale/Scope**: All nearby NPCs receive alerts.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/combat-alert/
├── trigger.ts            # Alert trigger (new)
├── broadcast.ts          # Alert broadcast (new)
├── respond.ts            # Alert response (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Combat alert must compile. Broadcasting must work.

## Production caller chain

Entry: `src/game/npc/combat-alert/trigger.ts`. Used by NPC AI.

## Cross-repo seams

None.
