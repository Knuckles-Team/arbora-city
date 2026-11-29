# GAME-AI-SPEECH-RECOGNITION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Speech recognition system processes voice input. The system handles speech capture, voice command recognition, voice-to-text conversion, and command execution.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP WebMCP. Input system.
- **Storage**: In-memory speech state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Recognition within one second.
- **Constraints**: Simple recognition at MVP. No complex grammar.
- **Scale/Scope**: Up to twenty voice commands.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ai/speech-recognition/
├── capture.ts            # Capture (new)
├── convert.ts            # Conversion (new)
├── match.ts              # Matching (new)
├── execute.ts            # Execution (new)
├── define.ts             # Definition (new)
├── feedback.ts           # Feedback (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Speech must compile. Recognition must be accurate.

## Production caller chain

Entry: `src/game/ai/speech-recognition/capture.ts`. Used by AI MCP.

## Cross-repo seams

None.
