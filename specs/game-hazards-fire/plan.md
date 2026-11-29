# GAME-HAZARDS-FIRE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Fire hazard system manages fire in the world. The system handles fire placement, fire spread, fire damage to entities, fire destruction of objects, and fire extinguishing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weather system. Physics engine. Damage system.
- **Storage**: In-memory fire state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Hazard subsystem.
- **Performance Goals**: Fire update within one frame.
- **Constraints**: Simple fire at MVP. No realistic fire simulation.
- **Scale/Scope**: Up to one hundred active fires.

## Project Structure

```
src/hazards/fire/
├── place.ts              # Fire placement (new)
├── spread.ts             # Fire spread (new)
├── damage.ts             # Fire damage (new)
├── burn.ts               # Burning (new)
├── extinguish.ts         # Fire extinguish (new)
├── render.ts             # Fire rendering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Fire must compile. Spread must be correct.

## Production caller chain

Entry: `src/hazards/fire/place.ts`. Fire hazard used by environment.

## Cross-repo seams

None.
