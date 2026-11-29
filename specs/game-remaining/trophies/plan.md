# GAME-TROPHIES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Trophy system provides platform-level achievement trophies. The system handles trophy unlocking, display, and cross-platform synchronization.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Achievement system. Platform abstraction.
- **Storage**: Cloud-stored trophy data.
- **Testing**: Vitest contract tests with mock platform.
- **Target Platform**: Web browser with platform integration.
- **Project Type**: Trophy subsystem.
- **Performance Goals**: Trophy unlock within one second.
- **Constraints**: No platform trophy APIs at MVP. Mock platform for testing.
- **Scale/Scope**: Up to fifty platform trophies.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/trophies/
├── unlock.ts             # Trophy unlock (new)
├── display.ts            # Trophy display (new)
├── sync.ts               # Trophy sync (new)
├── status.ts             # Status check (new)
├── earn.ts               # Trophy earning (new)
├── rarity.ts             # Rarity display (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Trophies must compile. Platform integration must use abstraction layer.

## Production caller chain

Entry: `src/trophies/unlock.ts`. Called from achievement system.

## Cross-repo seams

None.
