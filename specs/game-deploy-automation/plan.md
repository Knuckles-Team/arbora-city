# GAME-DEPLOY-AUTOMATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One-click deploy automates the entire server deployment pipeline. A single click builds the Docker container, pushes it to the registry, provisions infrastructure, and starts the server. Supports cloud providers, bare metal, and self-hosted deployments.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None at MVP. Container runtime.
- **Storage**: In-memory deploy state. Git-stored configs.
- **Testing**: Vitest contract tests.
- **Target Platform**: Command-line tool for deploy operator.
- **Project Type**: Deployment subsystem.
- **Performance Goals**: One-click deploy completes within sixty seconds.
- **Constraints**: Docker and Docker Compose. Kubernetes optional later.
- **Scale/Scope**: Up to one hundred simultaneous deployments.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/deploy/deploy/deploy.ts
src/game/deploy/deploy/index.ts
src/game/deploy/deploy/build.ts
src/game/deploy/deploy/push.ts
src/game/deploy/deploy/provision.ts
src/game/deploy/deploy/config.ts
src/game/deploy/deploy/status.ts
src/game/deploy/deploy/rollback.ts
src/game/deploy/deploy/multi-region.ts
src/game/deploy/deploy/healthcheck.ts
src/game/deploy/deploy/scale-deploy.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/deploy/deploy/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/deploy/deploy/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/deploy/deploy/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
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

Deploy automation must compile. One-click deploy must work end-to-end.

## Production caller chain

Entry: `src/game/deploy/deploy/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-DEPLOY-AUTOMATION-R001` runs in `src/game/deploy/deploy/deploy.ts`.

## Cross-repo seams

None.
