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

## Project Structure

```
src/hud/chat/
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

Entry: `src/hud/chat/display.ts`. Chat used by HUD system.

## Cross-repo seams

None.
