# GAME-VEHICLES-EMERGENCY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Emergency vehicle system manages police and ambulance vehicles. The system handles emergency vehicle types, siren sounds, emergency response, and law enforcement deployment.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP vehicle. Wanted levels. Audio system.
- **Storage**: In-memory vehicle data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Response within two seconds.
- **Constraints**: Simple emergency at MVP. No complex deployment.
- **Scale/Scope**: Up to five emergency vehicle types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/vehicles/emergency/
├── define.ts             # Definition (new)
├── siren.ts              # Siren sound (new)
├── deploy.ts             # Deployment (new)
├── pursue.ts             # Pursuit (new)
├── block.ts              # Road blocking (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Emergency must compile. Response must be timely.

## Production caller chain

Entry: `src/game/vehicles/emergency/define.ts`. Used by vehicle system.

## Cross-repo seams

None.
