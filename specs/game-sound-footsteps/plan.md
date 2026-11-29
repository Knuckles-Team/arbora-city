# GAME-SOUND-FOOTSTEPS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Footstep sound system manages footstep audio. The system handles surface-specific sounds, footstep volume, footstep rhythm, and running vs walking sounds.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Spatial audio. Character animations.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Sound play within one frame.
- **Constraints**: Simple surface mapping at MVP. No complex material detection.
- **Scale/Scope**: Up to five surface types.

## Project Structure

```
src/sound/footsteps/
├── play.ts               # Footstep play (new)
├── surface.ts            # Surface selection (new)
├── speed.ts              # Speed scaling (new)
├── run.ts                # Running steps (new)
├── swim.ts               # Swimming sounds (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Audio must compile. Rhythm must sync.

## Production caller chain

Entry: `src/sound/footsteps/play.ts`. Used by spatial audio.

## Cross-repo seams

None.
