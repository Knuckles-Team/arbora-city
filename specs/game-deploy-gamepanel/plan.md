# GAME-DEPLOY-PANEL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Game server panel provides a web-based dashboard for managing game servers. The system includes server listing, individual server controls, real-time monitoring, and server configuration.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Deploy automation. Server hosting.
- **Storage**: In-memory panel state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Panel subsystem.
- **Performance Goals**: Panel loads within two seconds.
- **Constraints**: Web-based panel. No desktop app at MVP.
- **Scale/Scope**: Unlimited servers in panel.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/deploy/panel/
├── dashboard.ts          # Server dashboard (new)
├── controls.ts           # Server controls (new)
├── monitor.ts            # Real-time monitoring (new)
├── config.ts             # Panel config (new)
├── logs.ts               # Live logs (new)
├── auth.ts               # Panel auth (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Panel must compile. Dashboard must load quickly.

## Production caller chain

Entry: `src/game/deploy/panel/dashboard.ts`. Web panel is the server management UI.

## Cross-repo seams

None.
