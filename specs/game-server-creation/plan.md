# GAME-SERVER-CREATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server creation provides a wizard for creating game servers with preset configurations. Players select templates, configure settings, and deploy servers.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server hosting (GAME-SERVER-HOSTING).
- **Storage**: Browser IndexedDB and localStorage.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Server creation UI.
- **Performance Goals**: Operations complete within five seconds.
- **Constraints**: No external dependencies at MVP.
- **Scale/Scope**: Up to fifty server templates.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/creation/
├── wizard.ts               # Wizard flow (new)
├── templates.ts            # Templates (new)
├── config-form.ts          # Config form (new)
├── deploy.ts               # Deploy action (new)
├── presets.ts              # Presets (new)
├── validation.ts           # Validation (new)
├── clone.ts                # Cloning (new)
└── index.ts                # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Creation UI must compile. Template selection must work.

## Production caller chain

Entry: `src/game/server/creation/wizard.ts`. Called from server management UI.

## Cross-repo seams

None.
