# GAME-RENDERING-PARTICLES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Particle system manages all particle effects. The system handles particle type generation, particle behavior, particle rendering, and particle interactions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: World system. Rendering engine.
- **Storage**: In-memory particle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Particle render within one frame.
- **Constraints**: Simple particle system at MVP. No complex fluid simulations.
- **Scale/Scope**: Up to five hundred active particles.

## Project Structure

```
src/rendering/particles/
├── define.ts             # Particle definition (new)
├── spawn.ts              # Particle spawn (new)
├── update.ts             # Particle update (new)
├── render.ts             # Particle render (new)
├── destroy.ts            # Particle destroy (new)
├── collision.ts          # Particle collision (new)
├── fade.ts               # Particle fade (new)
├── size.ts               # Particle sizing (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Particles must compile. Rendering must be performant.

## Production caller chain

Entry: `src/rendering/particles/define.ts`. Particle system used by effects.

## Cross-repo seams

None.
