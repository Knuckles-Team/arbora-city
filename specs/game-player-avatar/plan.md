# GAME-PLAYER-AVATAR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Avatar system manages player character appearance. The system handles avatar parts, avatar colors, avatar customization UI, and avatar saving.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player profiles. Rendering engine.
- **Storage**: In-memory player state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Player subsystem.
- **Performance Goals**: Customization within one second.
- **Constraints**: Simple avatar at MVP. No full body customization.
- **Scale/Scope**: One avatar per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/player/avatar/
├── parts.ts              # Avatar parts (new)
├── colors.ts             # Avatar colors (new)
├── preview.ts            # 3D preview (new)
├── save.ts               # Saving (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Avatar must compile. Customization must work.

## Production caller chain

Entry: `src/game/player/avatar/parts.ts`. Used by player profiles.

## Cross-repo seams

None.
