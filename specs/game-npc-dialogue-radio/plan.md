# GAME-NPC-DIALOGUE-RADIO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Radio system manages NPC radio communications. The system handles radio chatter types, radio communication channels, radio types, and radio volume.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Dialogue system. Audio system.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Radio play within one hundred milliseconds.
- **Constraints**: Simple radio at MVP. No encryption.
- **Scale/Scope**: Up to ten radio types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/dialogue/radio/
├── define.ts             # Radio definition (new)
├── chatter.ts            # Chatter (new)
├── message.ts            # Message (new)
├── tune.ts               # Tuning (new)
├── enemy.ts              # Enemy radio (new)
├── static.ts             # Static (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Radio must compile. Chatter must be clear.

## Production caller chain

Entry: `src/game/npc/dialogue/radio/define.ts`. Used by NPC AI.

## Cross-repo seams

None.
