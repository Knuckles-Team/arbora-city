# GAME-HUD-CHAT-DISPLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Chat display system manages chat message presentation. The system handles chat message rendering, message formatting by source (global/say/team), chat history storage, and chat scrolling.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. Chat system.
- **Storage**: In-memory chat state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Display within fifty milliseconds.
- **Constraints**: Simple chat at MVP. No chat formatting beyond color.
- **Scale/Scope**: Up to one hundred chat messages visible.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/chat-display/
├── render.ts             # Message rendering (new)
├── format.ts             # Source formatting (new)
├── history.ts            # History storage (new)
├── scroll.ts             # Chat scrolling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Chat display must compile. Formatting must work.

## Production caller chain

Entry: `src/game/hud/chat-display/render.ts`. Used by HUD.

## Cross-repo seams

None.
