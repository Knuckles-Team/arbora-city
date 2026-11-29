# GAME-AUDIO-ROUTING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Audio routing system manages audio channel assignment. The system handles audio group routing, ducking priority assignment, and group-based mixing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system. Audio mixing.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Routing update within one frame.
- **Constraints**: Simple routing at MVP. No dynamic routing.
- **Scale/Scope**: Up to eight audio groups.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/audio/routing/
├── define.ts             # Audio group definition (new)
├── route.ts              # Sound routing (new)
├── priority.ts           # Group priority (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Audio routing must compile. Grouping must work.

## Production caller chain

Entry: `src/game/audio/routing/define.ts`. Used by audio.

## Cross-repo seams

None.
