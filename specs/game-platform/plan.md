# GAME-PLATFORM — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The game engine boots four modules (simulation, render, input, audio) in a fixed order, runs the simulation in a Web Worker, and runs the render on the main thread. The player opens a URL in a browser to play. The build pipeline compiles TypeScript, bundles assets, and outputs a distributable package.

## Technical Context

- **Language/Version**: TypeScript 5.4+, targeting ES2022.
- **Primary Dependencies**: Three.js 0.168+ for 3D rendering. A bundler (Vite or Rollup).
- **Storage**: No persistent storage. The game keeps state in memory between frames.
- **Testing**: Vitest for unit and integration tests. No framework for the render layer.
- **Target Platform**: Web browser with WebGL 2 or WebGPU support. Windows, Linux, macOS.
- **Project Type**: Interactive web game.
- **Performance Goals**: Simulation at ten hertz. Render at sixty hertz. Load within three seconds.
- **Constraints**: No native code in the renderer. The simulation may use Rust compiled to WebAssembly later.
- **Scale/Scope**: A city of up to fifty thousand tiles. Up to two thousand NPCs on screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/engine/engine/bootstrap.ts
src/game/engine/engine/module-loader.ts
src/game/types/engine.ts
src/game/engine/engine/simulation.worker.ts
src/game/engine/engine/threads.ts
src/game/renderer/canvas.ts
src/game/renderer/create.ts
src/game/config/defaults.ts
src/game/config/loader.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/engine/engine/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/engine/engine/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/engine/engine/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/config/`, `src/game/types/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

The pre-commit hook must pass `npx vitest run --passWithNoTests` before every commit. The build script must produce a valid distributable package. The output must load in a headless browser without JavaScript errors.

## Production caller chain

Entry: `src/game/engine/engine/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-PLATFORM-R001` runs in `src/game/engine/engine/bootstrap.ts`.

## Cross-repo seams

None. This spec is self-contained within the game repository.
