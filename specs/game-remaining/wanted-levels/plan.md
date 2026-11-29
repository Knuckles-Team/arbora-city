# GAME-WANTED-LEVELS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Wanted level system tracks player criminal activity. The system handles wanted level increase, decrease, law enforcement response, and wanted star display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Core mechanics. NPC AI system.
- **Storage**: In-memory wanted state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Wanted system.
- **Performance Goals**: Wanted level update within one second.
- **Constraints**: No dynamic law enforcement at MVP. Simple law spawn system.
- **Scale/Scope**: Up to five wanted levels.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/wanted/
├── increase.ts           # Level increase (new)
├── decrease.ts           # Level decrease (new)
├── display.ts            # Star display (new)
├── spawn.ts              # Enforcement spawn (new)
├── clear.ts              # Wanted clearing (new)
├── calculate.ts          # Wanted calculation (new)
├── decay.ts              # Wanted decay (new)
├── query.ts              # Wanted query (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Wanted levels must compile. Level changes must be visible immediately.

## Production caller chain

Entry: `src/wanted/increase.ts`. Called from game mechanics core.

## Cross-repo seams

None.
