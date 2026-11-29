# GAME-PHYSICS-EXPLOSION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Explosion physics system manages explosion effects. The system handles blast radius calculation, explosion force application, shockwave propagation, and explosion damage.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Physics collisions. Explosive weapons.
- **Storage**: In-memory physics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Physics subsystem.
- **Performance Goals**: Explosion within one hundred milliseconds.
- **Constraints**: Simple sphere blast at MVP. No complex shockwave.
- **Scale/Scope**: Up to ten simultaneous explosions.

## Project Structure

```
src/physics/explosion/
├── radius.ts             # Blast radius (new)
├── force.ts              # Force application (new)
├── damage.ts             # Explosion damage (new)
├── shockwave.ts          # Shockwave (new)
├── destroy.ts            # Destruction (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Explosion must compile. Forces must be correct.

## Production caller chain

Entry: `src/physics/explosion/radius.ts`. Used by explosive weapons.

## Cross-repo seams

None.
