# GAME-PLANET-BIOME-POLAR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

ice, snow, extreme cold with procedural flora and fauna.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Polar Biome

## Project Structure

```
src/planet/biomes/polar/
├── define.ts
├── flora.ts
├── fauna.ts
├── resources.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/planet/biomes/polar/index.ts.

## Cross-repo seams

None.
