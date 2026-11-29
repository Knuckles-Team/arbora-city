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

## Project Structure

```
src/mcp/gameplay/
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

Entry: `src/mcp/gameplay/movement.ts`. Used by mcp-multiplexer and mcp-webmcp.

## Cross-repo seams

None.
