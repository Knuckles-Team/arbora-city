# GAME-NETWORKING-NAT-PUNCH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

NAT punchthrough system manages NAT traversal. The system handles NAT type detection, NAT punchthrough protocol implementation, and NAT holepunching for direct connections.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking core.
- **Storage**: In-memory network state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Networking subsystem.
- **Performance Goals**: Detection within two seconds.
- **Constraints**: Simple NAT at MVP. No STUN/TURN.
- **Scale/Scope**: All connections use NAT detection.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/networking/nat-punch/
├── detect.ts             # NAT detection (new)
├── punch.ts              # Punchthrough (new)
├── hole.ts               # Holepunching (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

NAT punchthrough must compile. Connection must work.

## Production caller chain

Entry: `src/game/networking/nat-punch/detect.ts`. Used by networking.

## Cross-repo seams

None.
