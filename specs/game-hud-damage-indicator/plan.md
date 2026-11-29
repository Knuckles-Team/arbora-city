# GAME-HUD-DAMAGE-INDICATOR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Damage indicator system manages damage feedback on the HUD. The system handles damage flash overlay, directional damage arrows, health bar update on damage, and screen pulse effects.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. Health system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple flash at MVP. No complex screen effects.
- **Scale/Scope**: One damage indicator per player.

## Project Structure

```
src/hud/damage-indicator/
├── flash.ts              # Damage flash (new)
├── direction.ts          # Direction indicator (new)
├── health.ts             # Health bar update (new)
├── pulse.ts              # Screen pulse (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Damage indicator must compile. Flash must be smooth.

## Production caller chain

Entry: `src/hud/damage-indicator/flash.ts`. Used by HUD.

## Cross-repo seams

None.
