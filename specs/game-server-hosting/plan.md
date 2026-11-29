# GAME-SERVER-HOSTING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server hosting enables players and administrators to create, configure, and manage game servers. Supports dedicated servers, cloud hosting, auto-provisioning, and hosting provider selection. Players host from their machine or rent servers from providers.

## Technical Context

- **Language/Version**: TypeScript 5.4+ with Node 20+ for tooling.
- **Primary Dependencies**: None.
- **Storage**: Browser IndexedDB and localStorage.
- **Testing**: Vitest contract tests.
- **Target Platform**: Windows, Linux, macOS.
- **Project Type**: Infrastructure tooling.
- **Performance Goals**: Operations complete within five seconds.
- **Constraints**: No external dependencies at MVP.
- **Scale/Scope**: Up to fifty concurrent server instances.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/
├── hosting.ts              # Server creation (new)
├── provisioning.ts         # Auto-provisioning (new)
├── cloud.ts                # Cloud deployment (new)
├── monitoring.ts           # Health monitoring (new)
├── updates.ts              # Zero-downtime updates (new)
├── scaling.ts              # Resource scaling (new)
├── backup.ts               # State backup (new)
├── logs.ts                 # Log collection (new)
├── restart.ts              # Graceful restart (new)
├── shutdown.ts             # Graceful shutdown (new)
├── networking.ts           # Port configuration (new)
├── metadata.ts             # Server metadata (new)
├── security.ts             # Password/security (new)
├── status.ts               # Status endpoint (new)
└── index.ts                # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Server hosting must compile and run on Linux and Windows. Port configuration must work on both platforms.

## Production caller chain

Entry: `src/game/server/hosting.ts`. Called from game settings (GAME-SETTINGS), multiplayer sessions (GAME-MULTIPLAYER-SESSIONS), and server browsing (GAME-SERVER-BROWSING).

## Cross-repo seams

None.
