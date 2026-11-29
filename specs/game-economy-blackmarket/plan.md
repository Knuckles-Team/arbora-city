# GAME-ECONOMY-BLACKMARKET — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Black market system manages illegal trade. The system handles black market shop placement, restricted item selling, price markup, and law enforcement reaction.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Economy shops. Wanted level system.
- **Storage**: In-memory black market data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Transaction within one second.
- **Constraints**: Simple black market at MVP. No complex laundering mechanics.
- **Scale/Scope**: Up to twenty black market shops.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/economy/blackmarket/
├── define.ts             # Shop definition (new)
├── sell.ts               # Illegal sale (new)
├── buy.ts                # Restricted purchase (new)
├── markup.ts             # Price markup (new)
├── wanted.ts             # Wanted increase (new)
├── hide.ts               # Location hiding (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Black market must compile. Wanted levels must be consistent.

## Production caller chain

Entry: `src/game/economy/blackmarket/define.ts`. Used by economy system.

## Cross-repo seams

None.
