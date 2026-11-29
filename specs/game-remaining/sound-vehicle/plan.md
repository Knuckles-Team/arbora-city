# GAME-SOUND-VEHICLE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vehicle sound system manages all vehicle audio. The system handles engine sounds, tire sounds, impact sounds, and vehicle interior sounds.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system. Vehicle system.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Sound update within one frame.
- **Constraints**: Simple engine sound at MVP. No complex RPM-based synthesis.
- **Scale/Scope**: All vehicles have engine sound.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/sound/vehicle/
├── engine.ts             # Engine sound (new)
├── rpm.ts                # RPM scaling (new)
├── tire.ts               # Tire sound (new)
├── impact.ts             # Impact sound (new)
├── interior.ts           # Interior sound (new)
├── stop.ts               # Engine stop (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Audio must compile. Sounds must sync.

## Production caller chain

Entry: `src/sound/vehicle/engine.ts`. Used by vehicle system.

## Cross-repo seams

None.
