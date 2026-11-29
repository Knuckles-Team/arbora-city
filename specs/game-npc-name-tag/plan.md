# GAME-NPC-NAME-TAG — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Name tag system manages NPC name display. The system handles name tag rendering, name tag distance culling, name tag customization, and name tag position tracking.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Rendering engine.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple name tag at MVP.
- **Scale/Scope**: Up to five hundred name tags active.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/name-tag/
├── render.ts             # Name tag rendering (new)
├── cull.ts               # Distance culling (new)
├── style.ts              # Style customization (new)
├── position.ts           # Position tracking (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Name tags must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/npc/name-tag/render.ts`. Used by NPC visibility.

## Cross-repo seams

None.
