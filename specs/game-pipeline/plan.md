# GAME-PIPELINE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The pipeline module provides a build script that compiles TypeScript, bundles the output, copies assets, generates an index.html, and produces a distributable directory. The script uses strict type checking and exits with an error on any type mismatch.

## Technical Context

- **Language/Version**: TypeScript 5.4+ (source). Build uses Node 20+.
- **Primary Dependencies**: TypeScript compiler. A bundler (Vite or esbuild).
- **Storage**: Output directory at the configured path. Default: `dist/`.
- **Testing**: Vitest contract tests against the build output.
- **Target Platform**: Any environment with Node 20+.
- **Project Type**: Build infrastructure.
- **Performance Goals**: Build completes within thirty seconds.
- **Constraints**: No external CI platform. The build script is the single source of truth.
- **Scale/Scope**: One build configuration. One output directory.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text

```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/pipeline/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/pipeline/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/pipeline/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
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

The build script must pass `npx vitest run tests/build.test.ts` before any commit. The output index.html must load in a headless browser without errors. The output directory must contain all required files.

## Production caller chain

Entry: `src/game/pipeline/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-PIPELINE-R001` runs in `src/game/pipeline/index.ts` (planned).

## Cross-repo seams

None. This spec is self-contained within the game repository.
