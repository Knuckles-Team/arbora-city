# GAME-MCP-MULTIPLEXER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Multiplexer routes MCP tool calls, composes cross-tool workflows, and executes independent tools in parallel.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP core registry.
- **Storage**: In-memory routing table.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: MCP routing layer.
- **Performance Goals**: Routing under 0.5ms. Parallel execution under 100ms for 5 tools.
- **Constraints**: No external service calls from routing logic.
- **Scale/Scope**: Up to 32 tools, up to 8 parallel.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/mcp/multiplexer/
├── router.ts           # Tool routing (new)
├── composer.ts         # Tool composition (new)
├── parallel.ts         # Parallel execution (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Multiplexer must compile. Routing and parallel execution must work.

## Production caller chain

Entry: `src/game/mcp/multiplexer/router.ts`. Used by mcp-webmcp and external MCP clients.

## Cross-repo seams

None.
