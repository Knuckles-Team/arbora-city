# GAME-NETWORKING-VOICE-ACT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Voice activation system manages push-to-talk and voice-activated transmission. The system handles activation type selection, threshold adjustment, and activation toggle.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking voice. Audio system.
- **Storage**: In-memory network state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Networking subsystem.
- **Performance Goals**: Activation within fifty milliseconds.
- **Constraints**: Simple activation at MVP.
- **Scale/Scope**: One voice activation setting per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/networking/voice-activation/
├── type.ts               # Activation type (new)
├── threshold.ts          # Sensitivity threshold (new)
├── toggle.ts             # Toggle activation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Voice activation must compile. Sensitivity must work.

## Production caller chain

Entry: `src/game/networking/voice-activation/type.ts`. Used by voice chat.

## Cross-repo seams

None.
