# GAME-WANTED-POLICE-RESPONSE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Police response system manages escalated law enforcement. The system handles police barricade deployment, SWAT team deployment, and helicopter pursuit.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Wanted levels. NPC AI.
- **Storage**: In-memory law enforcement state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Mechanics subsystem.
- **Performance Goals**: Response within five seconds.
- **Constraints**: Simple response at MVP. No complex tactical deployment.
- **Scale/Scope**: Up to five SWAT teams active.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/wanted/police-response/
├── barricade.ts          # Barricade (new)
├── swat.ts               # SWAT deployment (new)
├── heli.ts               # Helicopter (new)
├── block.ts              # Blocking (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Response must compile. Deployment must be timely.

## Production caller chain

Entry: `src/wanted/police-response/barricade.ts`. Used by wanted levels.

## Cross-repo seams

None.
