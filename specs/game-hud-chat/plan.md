# GAME-HUD-CHAT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Chat system manages in-game chat. The system handles chat display, chat input, chat channels (global, team, proximity), and chat history.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. Networking.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with HTML overlay.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Chat update within one frame.
- **Constraints**: Simple HTML overlay at MVP. No custom rendering.
- **Scale/Scope**: Three chat channels.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/chat/
├── display.ts            # Chat display (new)
├── input.ts              # Chat input (new)
├── send.ts               # Chat send (new)
├── channel.ts            # Channel switch (new)
├── history.ts            # Chat history (new)
├── filter.ts             # Chat filtering (new)
├── name.ts               # Sender name (new)
├── scroll.ts             # Auto-scroll (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Chat must compile. Messages must display correctly.

## Production caller chain

Entry: `src/game/hud/chat/display.ts`. Chat used by HUD system.

## Cross-repo seams

None.
