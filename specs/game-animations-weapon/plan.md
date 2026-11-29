# GAME-ANIMATIONS-WEAPON — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Weapon animation system manages all weapon-related animations. The system handles weapon idle sway, weapon draw, weapon fire, and weapon reload animations.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Animation core. Weapons.
- **Storage**: In-memory animation data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Animation subsystem.
- **Performance Goals**: Animation update within one frame.
- **Constraints**: Simple weapon animations at MVP.
- **Scale/Scope**: Up to twenty weapon-specific animations.

## Project Structure

```
src/animations/weapon/
├── sway.ts               # Weapon sway (new)
├── draw.ts               # Weapon draw (new)
├── fire.ts               # Weapon fire (new)
├── reload.ts             # Weapon reload (new)
├── ready.ts              # Weapon ready (new)
├── holster.ts            # Weapon holster (new)
├── sync.ts               # Fire sync (new)
├── blend.ts              # Reload blend (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Animations must compile. Sync must be precise.

## Production caller chain

Entry: `src/animations/weapon/sway.ts`. Called from FPS shooting.

## Cross-repo seams

None.
