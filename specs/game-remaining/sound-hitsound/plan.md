# GAME-SOUND-HITSOUND — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Hit sound system manages hit feedback. The system handles hit marker sounds, hit marker visual feedback, hit marker vibrations, and hit marker flash.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system. FPS shooting. HUD system.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Hit feedback within one hundred milliseconds.
- **Constraints**: Simple hit feedback at MVP. No complex vibrations.
- **Scale/Scope**: All hits trigger feedback.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/sound/hitsound/
├── play.ts               # Hit sound (new)
├── flash.ts              # Hit flash (new)
├── vibrate.ts            # Vibration (new)
├── headshot.ts           # Headshot sound (new)
├── kill.ts               # Kill sound (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Audio must compile. Feedback must be clear.

## Production caller chain

Entry: `src/sound/hitsound/play.ts`. Used by FPS shooting.

## Cross-repo seams

None.
