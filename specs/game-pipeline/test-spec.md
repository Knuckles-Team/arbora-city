# GAME-PIPELINE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-601 | GAME-PIPELINE-R001 | Contract | Run the build script on valid TypeScript source. | The build succeeds with no type errors. | `build.test.ts::buildCompile` |
| T-602 | GAME-PIPELINE-R002 | Contract | Run the build script on a source file with imports. | A single bundle file is created in the output directory. | `build.test.ts::buildBundle` |
| T-603 | GAME-PIPELINE-R003 | Contract | Place three asset files in the assets directory and run the build. | All three files are copied to the output directory. | `build.test.ts::buildAssets` |
| T-604 | GAME-PIPELINE-R004 | Contract | Run the build script and inspect the index.html. | The index.html loads the bundle file and contains a canvas element. | `build.test.ts::buildIndex` |
| T-605 | GAME-PIPELINE-R005 | Contract | Run the build script with a custom output path. | The output directory is created at the custom path. | `build.test.ts::buildOutput` |
| T-606 | GAME-PIPELINE-R001.1 | Contract | Run the build script on source with a type error. | The build exits with a non-zero code. | `build.test.ts::buildFailOnTypeError` |
| T-607 | GAME-PIPELINE-R003.1 | Contract | Run the build and check that every asset file from the source directory appears in output. | The file count matches. | `build.test.ts::buildAssetCount` |
| T-608 | GAME-PIPELINE-R004.1 | Contract | Open the generated index.html in a headless browser. | The page loads without JavaScript errors. | `build.test.ts::buildHtmlLoad` |

## Negative and boundary cases

- T-601: Source directory is empty. The build must succeed with no output.
- T-602: Source file has no imports. The bundle must still be created.
- T-605: The output path does not exist. The build must create it.

## Quality and release proof

Run `npx vitest run tests/pipeline.test.ts` on the `tests/` directory.
