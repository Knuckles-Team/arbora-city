# GAME-VEHICLE-THEFT-DETAIL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vehicle theft detail system manages theft process. The system handles theft animation, theft success chance based on skill, and theft detection by nearby NPCs.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle theft. Wanted levels.
- **Storage**: In-memory theft state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Theft attempt within two seconds.
- **Constraints**: Simple success chance at MVP. No complex skill system.
- **Scale/Scope**: All vehicles can be stolen.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle-theft/
├── attempt.ts            # Attempt (new)
├── anim.ts               # Animation (new)
├── success.ts            # Success chance (new)
├── detect.ts             # Detection (new)
├── wanted.ts             # Wanted level (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Theft must compile. Animation must sync.

## Production caller chain

Entry: `src/vehicle-theft/attempt.ts`. Used by vehicle theft.

## Cross-repo seams

None.
