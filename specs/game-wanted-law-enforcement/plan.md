# GAME-WANTED-LAW-ENFORCEMENT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Law enforcement system manages NPC law enforcement. The system handles law enforcement types, response time, formation behavior, and coordination.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Wanted levels. NPC AI.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Mechanics subsystem.
- **Performance Goals**: Response within two seconds.
- **Constraints**: Simple coordination at MVP. No complex formations.
- **Scale/Scope**: Up to fifty law enforcement NPCs.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/mechanics/law-enforcement/
├── define.ts             # Types defined (new)
├── dispatch.ts           # Dispatch (new)
├── coordinate.ts         # Coordination (new)
├── formation.ts          # Formation (new)
├── radio.ts              # Radio communication (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Law enforcement must compile. Coordination must work.

## Production caller chain

Entry: `src/game/mechanics/law-enforcement/define.ts`. Used by wanted levels.

## Cross-repo seams

None.
