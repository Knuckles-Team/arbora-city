# GAME-PLAYER-PROFILES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Player profiles display player information including avatar, display name, bio, and statistics. The system handles profile creation, editing, and viewing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player authentication.
- **Storage**: Cloud-stored profile data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Profile subsystem.
- **Performance Goals**: Profile load within one second.
- **Constraints**: No external avatar hosting at MVP. Local avatar upload only.
- **Scale/Scope**: Up to one million player profiles.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/profiles/
├── create.ts             # Profile creation (new)
├── edit.ts               # Profile editing (new)
├── avatar.ts             # Avatar upload (new)
├── bio.ts                # Biography (new)
├── view.ts               # Profile display (new)
├── block.ts              # Player blocking (new)
├── stats.ts              # Profile statistics (new)
├── badge.ts              # Badge selection (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Profiles must compile. Avatar upload must validate file format.

## Production caller chain

Entry: `src/profiles/create.ts`. Called from profile UI.

## Cross-repo seams

None.
