# GAME-MCP-GAMEPLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

MCP gameplay exposes all FPS controls—movement, shooting, camera, crouch, jump, and sprint—as MCP tools.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP core. FPS controls system.
- **Storage**: In-memory game state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: MCP gameplay layer.
- **Performance Goals**: Tool response under 50ms.
- **Constraints**: Delegates to existing FPS controls. No duplicate logic.
- **Scale/Scope**: 12+ gameplay tools exposed.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/mcp/gameplay/
├── movement.ts         # WASD movement tool (new)
├── shooting.ts         # Weapon fire tool (new)
├── camera.ts           # Camera control tool (new)
├── actions.ts          # Crouch, jump, sprint tools (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Gameplay MCP must compile. Tool registration and execution must work.

## Production caller chain

Entry: `src/game/mcp/gameplay/movement.ts`. Used by mcp-multiplexer and mcp-webmcp.

## Cross-repo seams

None.
