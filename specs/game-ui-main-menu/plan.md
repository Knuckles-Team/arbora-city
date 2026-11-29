# GAME-UI-MAIN-MENU — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Main menu system manages the main menu. The system handles menu navigation, menu transitions, menu buttons, and menu background.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system.
- **Storage**: In-memory UI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with HTML overlay.
- **Project Type**: UI subsystem.
- **Performance Goals**: Button response within one hundred milliseconds.
- **Constraints**: Simple HTML menu at MVP. No custom rendering.
- **Scale/Scope**: Up to ten menu buttons.

## Project Structure

```
src/ui/main-menu/
├── show.ts               # Showing (new)
├── navigate.ts           # Navigation (new)
├── click.ts              # Click handling (new)
├── transition.ts         # Transition (new)
├── settings.ts           # Settings transition (new)
├── quit.ts               # Quit handling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

UI must compile. Navigation must be smooth.

## Production caller chain

Entry: `src/ui/main-menu/show.ts`. Used by UI system.

## Cross-repo seams

None.
