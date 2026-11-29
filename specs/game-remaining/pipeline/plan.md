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

```
build.config.mjs          # Build script entry point (new)
tsconfig.json             # TypeScript configuration (new)
assets/                   # Asset directory (new)
├── images/               # Image assets (new)
├── sounds/               # Audio assets (new)
└── fonts/                # Font assets (new)
tests/
└── build.test.ts         # Build script tests (new)
```

## Phase 1: Design

### Build phases

The build script runs three phases in sequence:
1. **Compile**: TypeScript compiler reads `tsconfig.json`, type-checks the source, and outputs JavaScript to the build directory.
2. **Bundle**: A bundler reads the compiled JavaScript, resolves all imports, and outputs a single bundle file.
3. **Copy**: The script copies the assets directory to the output directory and generates the index.html.

### TypeScript configuration

The `tsconfig.json` enables strict mode, targets ES2022, and sets the module to NodeNext. The source files are in `src/`. The output goes to `build/`.

### Bundler configuration

The bundler reads the compiled JavaScript from `build/`, resolves all module imports, and outputs a single file named `bundle.js` to the output directory.

### Asset copying

The script uses a glob pattern to find all files in the assets directory and copies each file to the output directory, preserving the directory structure.

### Index generation

The script writes an HTML template to the output directory. The template includes the game canvas element and a script tag that loads the bundle file.

## Phase 2: Task approach

All build phases are independent in the task list since the build script handles the sequencing. Each task corresponds to one requirement row.

## Complexity Tracking

None.

## Build contract

The build script must pass `npx vitest run tests/build.test.ts` before any commit. The output index.html must load in a headless browser without errors. The output directory must contain all required files.

## Production caller chain

The entry point is `build.config.mjs`. It is invoked by the developer or a CI pipeline. The script reads the source directory, runs the three build phases, and writes the output. The output directory is the final distributable package.

## Cross-repo seams

None. This spec is self-contained within the game repository.
