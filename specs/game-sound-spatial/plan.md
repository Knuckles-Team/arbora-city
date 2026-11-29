# GAME-SOUND-SPATIAL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Spatial audio system manages 3D positional sound. The system handles positional audio, sound attenuation with distance, listener orientation, and occlusion.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system. World system.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with Web Audio API.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Spatial update within one frame.
- **Constraints**: Simple distance attenuation at MVP. No complex occlusion.
- **Scale/Scope**: Up to one hundred simultaneous 3D sounds.

## Project Structure

```
src/sound/spatial/
├── play.ts               # Spatial play (new)
├── attenuate.ts          # Distance attenuation (new)
├── orient.ts             # Sound orientation (new)
├── occlude.ts            # Sound occlusion (new)
├── listener.ts           # Listener update (new)
├── stop.ts               # Spatial stop (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Spatial audio must compile. Updates must be smooth.

## Production caller chain

Entry: `src/sound/spatial/play.ts`. Spatial audio used by all sounds.

## Cross-repo seams

None.
