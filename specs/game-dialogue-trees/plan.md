# GAME-DIALOGUE-TREES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Dialogue tree system manages NPC conversation trees. The system handles node definitions, branching logic, choice presentation, and dialogue progression.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. MCP NPC tools.
- **Storage**: In-memory dialogue data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Dialogue subsystem.
- **Performance Goals**: Dialogue node transition within one hundred milliseconds.
- **Constraints**: Simple dialogue trees at MVP. No full language model integration.
- **Scale/Scope**: Up to one thousand dialogue trees.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/dialogue/
├── define.ts             # Dialogue definition (new)
├── start.ts              # Dialogue start (new)
├── choices.ts            # Choice presentation (new)
├── branch.ts             # Branch following (new)
├── end.ts                # Dialogue end (new)
├── display.ts            # Text display (new)
├── conditions.ts         # Condition checking (new)
├── actions.ts            # Dialogue actions (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Dialogue must compile. Branches must follow correctly.

## Production caller chain

Entry: `src/game/dialogue/define.ts`. Dialogue definitions used by NPC interaction.

## Cross-repo seams

None.
