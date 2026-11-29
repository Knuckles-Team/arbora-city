# GAME-PATHFINDING-OBSTACLE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Obstacle avoidance system manages dynamic obstacles during navigation. The system handles obstacle detection, obstacle avoidance, and path recalculation when blocked.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Pathfinding core. Physics engine.
- **Storage**: In-memory navigation data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Pathfinding subsystem.
- **Performance Goals**: Avoidance within one hundred milliseconds.
- **Constraints**: Simple avoidance at MVP. No complex collision prediction.
- **Scale/Scope**: All paths avoid obstacles.

## Project Structure

```
src/pathfinding/obstacle/
├── detect.ts             # Obstacle detection (new)
├── avoid.ts              # Avoidance (new)
├── recalculate.ts        # Path recalculation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Obstacle avoidance must compile. Paths must be clear.

## Production caller chain

Entry: `src/pathfinding/obstacle/detect.ts`. Used by pathfinding.

## Cross-repo seams

None.
