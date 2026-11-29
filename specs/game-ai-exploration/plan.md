# GAME-AI-EXPLORATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AI exploration system manages AI city exploration. The system handles exploration pathfinding, area discovery, area coverage tracking, and map sharing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: AI play core. Pathfinding.
- **Storage**: In-memory AI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Exploration update within one second.
- **Constraints**: Simple exploration at MVP. No complex map generation.
- **Scale/Scope**: All AI players explore.

## Project Structure

```
src/ai/exploration/
├── explore.ts            # Exploration (new)
├── discover.ts           # Area discovery (new)
├── track.ts              # Coverage tracking (new)
├── share.ts              # Area sharing (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Exploration must compile. Discovery must work.

## Production caller chain

Entry: `src/ai/exploration/explore.ts`. Used by AI play.

## Cross-repo seams

None.
