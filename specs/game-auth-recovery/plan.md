# GAME-AUTH-RECOVERY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Account recovery allows players to regain access to their account through email verification and security questions. The system sends security alerts for suspicious activity.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Email service.
- **Storage**: In-memory recovery state. Cloud-stored email verification.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Recovery subsystem.
- **Performance Goals**: Recovery email within five minutes.
- **Constraints**: No phone number at MVP. Email-only recovery.
- **Scale/Scope**: Up to three recovery email addresses.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/auth/auth/recovery/index.ts
src/game/auth/auth/recovery/reset.ts
src/game/auth/auth/recovery/verify.ts
src/game/auth/auth/recovery/recovery.ts
src/game/auth/auth/recovery/alert.ts
src/game/auth/auth/recovery/history.ts
src/game/auth/auth/recovery/revoke.ts
src/game/auth/auth/recovery/delete.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/auth/auth/recovery/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/auth/auth/recovery/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/auth/auth/recovery/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/auth/auth/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Recovery code must compile. Email templates must be validated.

## Production caller chain

Entry: `src/game/auth/auth/recovery/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-AUTH-RECOVERY-R001` runs in `src/game/auth/auth/recovery/index.ts`.

## Cross-repo seams

None.
