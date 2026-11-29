# GAME-WEAPONS-HEADSHOT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Headshot system manages headshot detection and effects. The system handles headshot hit detection, headshot damage multiplier application, and headshot kill marker display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons damage. HUD system.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Detection within one frame.
- **Constraints**: Simple headshot at MVP. No complex hitbox.
- **Scale/Scope**: All weapons can headshot.

## Project Structure

```
src/weapons/headshot/
├── detect.ts           # Headshot detection (new)
├── multiplier.ts       # Damage multiplier (new)
├── marker.ts           # Headshot marker (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Headshot must compile. Detection must work.

## Production caller chain

Entry: `src/weapons/headshot/detect.ts`. Used by damage.

## Cross-repo seams

None.
