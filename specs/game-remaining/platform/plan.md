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

```
game/
├── specs/                          # Spec files (this directory)
│   ├── README.md
│   ├── platform/
│   │   ├── spec.md
│   │   ├── requirements.md
│   │   ├── tasks.md
│   │   ├── test-spec.md
│   │   └── plan.md (this file)
│   ├── city-simulation/
│   ├── fps-gameplay/
│   ├── game-mechanics/
│   ├── audio/
│   ├── ui/
│   └── pipeline/
├── src/
│   ├── index.html                  # Entry point (new)
│   ├── engine/
│   │   ├── bootstrap.ts            # Module loader (new)
│   │   ├── module-loader.ts        # Dynamic import wrapper (new)
│   │   ├── threads.ts              # Worker creation (new)
│   │   └── simulation.worker.ts    # Simulation loop in worker (new)
│   ├── renderer/
│   │   ├── create.ts               # Renderer creation (new)
│   │   └── canvas.ts               # Canvas setup (new)
│   ├── config/
│   │   ├── defaults.ts             # Default config values (new)
│   │   └── loader.ts               # Config file loader (new)
│   ├── types/
│   │   └── message.ts              # Typed message schema (new)
│   ├── input/                      # Placed by GAME-FPS spec
│   ├── simulation/                 # Placed by GAME-SIMULATION spec
│   ├── mechanics/                  # Placed by GAME-MECHANICS spec
│   └── audio/                      # Placed by GAME-AUDIO spec
├── tests/
│   ├── engine.test.ts              # Engine bootstrap tests (new)
│   ├── threads.test.ts             # Thread tests (new)
│   ├── renderer.test.ts            # Renderer tests (new)
│   └── pipeline.test.ts            # Build script tests (new)
├── config/
│   └── engine.json                 # Default config file (new)
├── build.config.mjs                # Build script (new)
├── vitest.config.ts                # Test config (new)
├── tsconfig.json                   # TypeScript config (new)
└── package.json                    # Node dependencies (new)
```

## Phase 1: Design

### Architecture

```mermaid
graph LR
  subgraph Main Thread
    HTML[index.html] --> Bootstrap[bootstrap.ts]
    Bootstrap --> Renderer[renderer/create.ts]
    Bootstrap --> Input[input.ts]
    Bootstrap --> Audio[audio.ts]
    Renderer --> Canvas[WebGL 2 Canvas]
    Input --> PointerLock[Pointer Lock API]
    Input --> Keyboard[Keyboard Events]
  end
  subgraph Worker Thread
    SimWorker[simulation.worker.ts] --> CitySim[city-simulation]
    SimWorker --> NPC[NPC behavior]
  end
  MessagePort[MessagePort] <-->|Typed messages| SimWorker
  Renderer -.->|City state via postMessage| SimWorker
```

### Data flow

1. `index.html` loads `bootstrap.ts`.
2. `bootstrap.ts` creates the message port and starts the simulation worker.
3. `bootstrap.ts` creates the WebGL renderer with the camera and lights.
4. `bootstrap.ts` registers the input handlers.
5. The simulation worker reads input, updates the city, and posts state.
6. The renderer reads the latest state and draws the scene.
7. The cycle repeats at sixty hertz on the main thread and at ten hertz on the worker.

### Thread communication

The message port carries typed data. Each message contains:
- Player position (x, y, z as float32).
- Player rotation (yaw, pitch as float32).
- NPC positions array (packed as Float32Array).
- City tile map (Uint8Array, 512x512).
- Frame counter (uint32).

The worker sends one message per simulation tick. The main thread polls the last message on every render frame.

## Phase 2: Task approach

Tasks are ordered producer first. Thread infrastructure (R002, R002.1) must be created before the simulation module. The build script (R005, R005.1) may run in parallel with module code. All tests run after the code they test is written.

## Complexity Tracking

None.

## Build contract

The pre-commit hook must pass `npx vitest run --passWithNoTests` before every commit. The build script must produce a valid distributable package. The output must load in a headless browser without JavaScript errors.

## Production caller chain

The entry point is `src/index.html`. It loads `src/engine/bootstrap.ts`. The bootstrap creates the worker, the renderer, and the input system. The worker drives the simulation. The renderer drives the canvas. The input system feeds the player model.

## Cross-repo seams

None. This spec is self-contained within the game repository.
