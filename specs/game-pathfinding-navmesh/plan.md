# GAME-PATHFINDING-NAVMESSH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Navmesh system manages navigation mesh generation and queries. The system handles navmesh generation from the level geometry, navmesh updates when the world changes, and navmesh query for pathfinding.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Pathfinding core. World system.
- **Storage**: In-memory navmesh data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Pathfinding subsystem.
- **Performance Goals**: Generation within one second.
- **Constraints**: Simple navmesh at MVP. No dynamic navmesh.
- **Scale/Scope**: One navmesh per level.

## Project Structure

```
src/pathfinding/navmesh/
├── generate.ts           # Navmesh generation (new)
├── update.ts             # Navmesh update (new)
├── query.ts              # Navmesh query (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Navmesh must compile. Generation must be correct.

## Production caller chain

Entry: `src/pathfinding/navmesh/generate.ts`. Used by pathfinding.

## Cross-repo seams

None.
