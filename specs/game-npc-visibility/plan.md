# GAME-NPC-VISIBILITY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Visibility system manages NPC render visibility. The system handles NPC draw distance, LOD-based visibility, occlusion culling, and visibility optimization.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Rendering engine.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Visibility update within one frame.
- **Constraints**: Simple visibility at MVP. No complex occlusion.
- **Scale/Scope**: All NPCs use visibility.

## Project Structure

```
src/npc/visibility/
├── distance.ts           # Draw distance (new)
├── lod.ts                # LOD visibility (new)
├── cull.ts               # Occlusion culling (new)
├── optimize.ts           # Optimization (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Visibility must compile. Culling must be accurate.

## Production caller chain

Entry: `src/npc/visibility/distance.ts`. Used by NPC AI.

## Cross-repo seams

None.
