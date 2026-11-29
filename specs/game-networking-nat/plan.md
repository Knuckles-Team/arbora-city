# GAME-NETWORKING-NAT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

NAT traversal enables direct peer-to-peer connections between players behind NAT. The system supports STUN, TURN, and ICE protocols for connectivity.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: WebRTC ICE implementation.
- **Storage**: In-memory connection state.
- **Testing**: Vitest contract tests with mock ICE.
- **Target Platform**: Web browser.
- **Project Type**: Connectivity subsystem.
- **Performance Goals**: P2P connection established within ten seconds.
- **Constraints**: No custom STUN server at MVP. Public STUN servers used.
- **Scale/Scope**: Up to one thousand simultaneous P2P connections.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/networking/nat/
├── stun.ts               # IP discovery (new)
├── gather.ts             # Candidate gathering (new)
├── offer.ts              # Offer creation (new)
├── answer.ts             # Answer handling (new)
├── p2p.ts                # P2P establishment (new)
├── turn.ts               # TURN fallback (new)
├── quality.ts            # Quality monitoring (new)
├── drop.ts               # Drop handling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

NAT traversal must compile. ICE protocol must be implemented correctly.

## Production caller chain

Entry: `src/game/networking/nat/stun.ts`. Called from multiplayer matchmaking.

## Cross-repo seams

None.
