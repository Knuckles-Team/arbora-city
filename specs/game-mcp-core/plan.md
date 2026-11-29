# GAME-MCP-CORE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

MCP core provides the server host, tool registration registry, JSON schema generation, and JSON-RPC protocol handling.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Engine platform layer.
- **Storage**: In-memory tool registry.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: MCP protocol layer.
- **Performance Goals**: Tool dispatch under 1ms.
- **Constraints**: Minimal dependencies. JSON-RPC 2.0 only.
- **Scale/Scope**: Up to 32 tools across all MCP modules.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/mcp/core/
├── server.ts           # MCP server host (new)
├── registry.ts         # Tool registration (new)
├── schema.ts           # JSON schema generation (new)
├── jsonrpc.ts          # JSON-RPC handler (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

MCP core must compile. Tool registration and JSON-RPC handling must work.

## Production caller chain

Entry: `src/game/mcp/core/server.ts`. Used by mcp-multiplexer and mcp-webmcp.

## Cross-repo seams

None.
