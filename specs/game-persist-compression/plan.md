# GAME-PERSISTENCE-COMPRESSION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Compression system manages save file size reduction. The system handles data compression on write, compression level selection, and decompression on read.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Persistence. Cloud storage.
- **Storage**: In-memory save state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Persistence subsystem.
- **Performance Goals**: Compress within one second.
- **Constraints**: Simple compression at MVP.
- **Scale/Scope**: All saves are compressed.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/persist/compression/
├── compress.ts           # Data compression (new)
├── level.ts              # Compression level (new)
├── decompress.ts         # Data decompression (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Compression must compile. Data integrity must be maintained.

## Production caller chain

Entry: `src/game/persist/compression/compress.ts`. Used by persistence.

## Cross-repo seams

None.
