# GAME-AUTH-SOCIAL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

OAuth integration allows players to sign in using social identity providers. The system supports standard OAuth 2.0 flows, token exchange, and identity mapping.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: OAuth 2.0 provider SDKs.
- **Storage**: OAuth tokens in memory. Player identity mapping in cloud.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with OAuth redirect support.
- **Project Type**: Social authentication.
- **Performance Goals**: OAuth redirect within two seconds.
- **Constraints**: No OAuth provider keys at MVP. Mock providers for testing.
- **Scale/Scope**: Up to ten OAuth providers supported.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/auth/oauth.ts   (planned)
src/game/auth/callback.ts   (planned)
src/game/auth/mapping.ts   (planned)
src/game/auth/link.ts   (planned)
src/game/auth/disconnect.ts   (planned)
src/game/auth/list.ts   (planned)
src/game/auth/validate.ts   (planned)
src/game/auth/error.ts   (planned)
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/auth/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/auth/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/auth/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward the modules of its own folder, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

OAuth code must compile. Provider integration must follow OAuth 2.0 spec.

## Production caller chain

Entry: `src/game/auth/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-AUTH-SOCIAL-R001` runs in `src/game/auth/oauth.ts` (planned).

## Cross-repo seams

None.
