# GAME-NETWORKING-LAG-COMP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Lag compensation system handles network latency. The system handles server-side state rewind, hit detection correction, and aim correction.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking latency. Multiplayer sessions.
- **Storage**: In-memory network state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Networking subsystem.
- **Performance Goals**: Compensation within one hundred milliseconds.
- **Constraints**: Simple rewind at MVP. No complex prediction.
- **Scale/Scope**: All networked players compensated.

## Project Structure

```
src/networking/lagcomp/
├── rewind.ts             # State rewind (new)
├── hit.ts                # Hit correction (new)
├── aim.ts                # Aim correction (new)
├── history.ts            # History storage (new)
├── clear.ts              # History clear (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Lag comp must compile. Rewind must be accurate.

## Production caller chain

Entry: `src/networking/lagcomp/rewind.ts`. Used by multiplayer sessions.

## Cross-repo seams

None.
