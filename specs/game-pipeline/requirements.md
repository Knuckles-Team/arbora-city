# GAME-PIPELINE — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one five-minute unit of work. A row names the file it touches, its caller chain, its Shape sentence and the test that proves it as `path::name`. The generator sets each row's state in `status.json`.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-PIPELINE-R001` | **TypeScript compilation.** The build script compiles the TypeScript source with strict type checking. The script exits with a non-zero code on any type error. Rows: `GAME-PIPELINE-R001.1`. Caller chain: `build.config.mjs` → TypeScript compiler. Shape: `build.config.mjs` with compiler options. | `build.test.ts::buildCompile` runs the build and verifies no type errors. |
| `GAME-PIPELINE-R002` | **JavaScript bundling.** The build script bundles the compiled JavaScript into a single file. Rows: `GAME-PIPELINE-R002.1`. Caller chain: `build.config.mjs` → bundler. Shape: `build.config.mjs` with bundler configuration. | `build.test.ts::buildBundle` runs the build and verifies a single bundle file is created. |
| `GAME-PIPELINE-R003` | **Asset copying.** The build script copies all files from the assets directory to the output directory. Rows: `GAME-PIPELINE-R003.1`. Caller chain: `build.config.mjs` → file copy. Shape: `build.config.mjs` with an asset glob pattern. | `build.test.ts::buildAssets` runs the build and verifies all assets are copied. |
| `GAME-PIPELINE-R004` | **Index generation.** The build script generates an index.html that loads the bundle file and includes the game canvas element. Rows: `GAME-PIPELINE-R004.1`. Caller chain: `build.config.mjs` → HTML template. Shape: `build.config.mjs` with an HTML template string. | `build.test.ts::buildIndex` runs the build and verifies the index.html loads the bundle. |
| `GAME-PIPELINE-R005` | **Output path.** The build script produces the output directory at the configured path. The default path is the dist directory. Rows: `GAME-PIPELINE-R005.1`. Caller chain: `build.config.mjs` → output directory path. Shape: `build.config.mjs` with a configurable output path. | `build.test.ts::buildOutput` runs the build and verifies the output directory exists at the expected path. |
