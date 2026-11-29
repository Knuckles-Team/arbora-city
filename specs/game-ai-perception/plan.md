# GAME-AI-PERCEPTION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AI perception system manages NPC perception. The system handles AI vision, AI hearing, perception range, and perception accuracy.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: AI play core. NPC AI.
- **Storage**: In-memory AI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Perception update within one frame.
- **Constraints**: Simple perception at MVP. No complex raycasting.
- **Scale/Scope**: All NPCs have perception.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ai/perception/
├── visual.ts             # Visual detection (new)
├── auditory.ts           # Auditory detection (new)
├── range.ts              # Perception range (new)
├── los.ts                # Line of sight (new)
├── fog.ts                # Fog of war (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Perception must compile. Detection must be accurate.

## Production caller chain

Entry: `src/game/ai/perception/visual.ts`. Used by AI play.

## Cross-repo seams

None.
