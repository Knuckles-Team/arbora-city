---
name: city-planet-rust
skill_type: skill
description: >-
  Just enough Rust and WebAssembly to work in planet-engine/ of arbora-city: the crate layout, how
  to build the terrain kernel with pnpm run planet:build, how to run cargo test, the
  one-call-per-array boundary and the single loader, determinism of kernel output, and the
  benchmark rule for moving a TypeScript kernel to WebAssembly. Use when a row touches
  planet-engine/, src/engine/arch/wasm.ts, a terrain or noise kernel, or proposes a new kernel.
  Do NOT use for TypeScript game rules (use city-game-systems), the globe renderer (use
  city-engine-threejs), or Blender asset scripts (use arbora-city-kit).
license: MIT
tags: [arbora-city, rust, webassembly, terrain]
metadata:
  version: '0.1.0'
---

# Planet engine in Rust

`planet-engine/` is a small Rust library that computes terrain heights from a seed. It is
compiled to WebAssembly (a compact binary format that browsers and Node run at near-native speed),
and the TypeScript side loads it once and calls it in bulk. Rust lives only in this folder; the
rest of the game is TypeScript ([CITY-ARCH-R011](../../specs/arch/requirements.md)).

## When to use

- A row that names `planet-engine/`, a `.wasm` kernel or `src/engine/arch/wasm.ts`.
- A row under [specs/planet](../../specs/planet/requirements.md) that changes the height field.
- A proposal to move slow TypeScript math into Rust.

## When NOT to use

- TypeScript simulation rules: `city-game-systems`.
- Drawing the globe or terrain meshes: `city-engine-threejs`.

## Rust in five lines

- A **crate** is one Rust package. `Cargo.toml` names it; `src/lib.rs` is its root.
- `mod noise;` pulls in `src/noise.rs`. `pub(crate)` means visible inside this crate only.
- `#[unsafe(no_mangle)] pub extern "C" fn` exports a function with a plain name that WebAssembly
  can call. Only numbers and memory offsets cross that boundary.
- `#[cfg(test)] mod tests` holds unit tests; `#[test]` marks one test; `cargo test` runs them.
- `f32::to_bits()` turns a float into its exact bits, which is how tests prove determinism.

## Files

| Path | Role | State |
|---|---|---|
| `planet-engine/Cargo.toml` | Crate manifest (`cdylib` for WebAssembly, `rlib` for tests) | exists |
| `planet-engine/rust-toolchain.toml` | Pins the Rust version and the `wasm32-unknown-unknown` target | exists |
| `planet-engine/src/lib.rs` | Exported functions and their tests | exists |
| `planet-engine/src/noise.rs` | Seeded noise used by the height field | exists |
| `scripts/build-planet-engine.mjs` | Builds the crate and copies `terrain-v1.wasm` out | exists |
| `src/engine/planet/native-terrain.ts` | Today's TypeScript caller of the kernel | exists |
| `src/engine/arch/wasm.ts` | `loadKernel(name)`, the one loader | planned (ARCH-R018) |
| `tests/bench/` | Benchmarks that justify a new kernel | planned (ARCH-R018) |
| `planet-engine/graphs/*.fn2`, `graphs.json` | Committed terrain noise graphs from the node editor | planned (PLANET-R015) |
| `planet-engine/src/graph/` | Decoder and scalar evaluator of those graphs | planned (PLANET-R015) |
| `planet-engine/tools/fn2-reference/` | Native tool that checks our evaluator against the reference library | planned (PLANET-R015.6) |

## Usage

### Build and test

```bash
cd planet-engine
cargo test                      # unit tests, runs natively, no browser needed
cargo fmt --check
cargo clippy --all-targets      # if clippy is installed for the pinned toolchain
cd ..
pnpm run planet:build           # release build to WebAssembly, copied to public/planet-engine/
pnpm run playtest:planet        # opens the planet preview in a browser using the Rust terrain
```

The toolchain file installs the pinned compiler and target the first time `cargo` runs. If the
target is missing, run `rustup target add wasm32-unknown-unknown` inside `planet-engine/`.

The built `.wasm` file is a build product. It is never committed (constitution R-IV).

### Change the height field

1. Read the planet row (for example [CITY-PLANET-R002.5](../../specs/planet/requirements.md)) and
   copy its recipe values into the code exactly.
2. Add or change a `#[test]` first. Assert on exact bits, not on "close enough".
3. Edit `src/lib.rs` or `src/noise.rs`.
4. Run `cargo test`, then `pnpm run planet:build`, then the TypeScript tests that read heights:
   `pnpm exec vitest run tests/engine/planet`.

Once [CITY-PLANET-R015](../../specs/planet/requirements.md) lands, terrain shape changes are graph
changes, not code changes: follow recipe 2 of
[the kit recipes](../arbora-city-kit/references/recipes.md). Code changes then go to the decoder or
the evaluator, and `pnpm run planet:graphs:verify` must pass.

## Rules that must not be broken

- Rust lives only under `planet-engine/`, with the edition and toolchain the crate pins
  ([CITY-ARCH-R011](../../specs/arch/requirements.md)).
- One loader: TypeScript reaches every kernel through `loadKernel(name)`, which instantiates each
  kernel once per worker or process ([CITY-ARCH-R018](../../specs/arch/requirements.md)).
- Bulk calls only: inputs go in as one typed array written into the kernel's memory, results come
  back as one typed array. No call per element across the boundary
  ([CITY-ARCH-R018](../../specs/arch/requirements.md)). Today's `elevation_m` takes one point per
  call; the loader row changes that, so do not add more per-point exports.
- A missing kernel refuses `KERNEL_UNAVAILABLE`, and the caller keeps its coarse data. Never fall
  back to a different terrain silently.
- Same seed, same bits: kernel output must not depend on the machine, thread count or call order.
  No randomness from the system, no time, no hash map iteration order.
- A new kernel lands only after a benchmark in `tests/bench/` shows the gain the row requires, at
  the `phone` profile's CPU throttle, recorded in [specs/arch/research.md](../../specs/arch/research.md)
  first ([CITY-ARCH-R018](../../specs/arch/requirements.md), foundation efficiency rule 5).
- Kernels run in the generation pool workers, never on the main thread
  ([CITY-ARCH-R012](../../specs/arch/requirements.md)).
- Save records stay tied to the recipe they were made with. A recipe change is a new kernel
  version, not an edit of the old one ([CITY-PLANET-R002.5](../../specs/planet/requirements.md)).

## Examples

A bulk export that follows the boundary rule. TypeScript writes `count` directions (x, y, z) into
the kernel's memory at `input`, calls once, and reads `count` heights at `output`:

```rust
// spec: CITY-ARCH-R018
#[unsafe(no_mangle)]
pub extern "C" fn elevations_m(seed: u32, input: *const f32, output: *mut f32, count: u32) {
    let n = count as usize;
    // SAFETY: the loader allocated both regions in this module's memory with the right sizes.
    let dirs = unsafe { core::slice::from_raw_parts(input, n * 3) };
    let out = unsafe { core::slice::from_raw_parts_mut(output, n) };
    for i in 0..n {
        out[i] = elevation_m(seed, dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2]);
    }
}

#[cfg(test)]
mod bulk_tests {
    use super::*;

    #[test]
    fn bulk_equals_single_calls() {
        let dirs = [0.0f32, 0.0, 1.0, 0.6, 0.0, 0.8];
        let mut out = [0.0f32; 2];
        elevations_m(42, dirs.as_ptr(), out.as_mut_ptr(), 2);
        assert_eq!(out[0].to_bits(), elevation_m(42, 0.0, 0.0, 1.0).to_bits());
        assert_eq!(out[1].to_bits(), elevation_m(42, 0.6, 0.0, 0.8).to_bits());
    }
}
```

Name and shape the real export as the row says; this only shows the pattern.

## Common mistakes

- Calling the kernel once per vertex from TypeScript. The boundary cost dominates; batch it.
- Committing `target/` or a `.wasm` file. Both are build products.
- Comparing floats with a tolerance in a determinism test. Compare `to_bits()`.
- Using `std::collections::HashMap` iteration to build output. Its order is not fixed.
- Adding a crate dependency without a row. Runtime dependencies are closed
  ([CITY-ARCH-R011](../../specs/arch/requirements.md)).
- Editing the recipe numbers "to look nicer". They belong to the planet row.

## Stop and ask when

- A row needs a kernel that has no benchmark record yet.
- `cargo test` passes but the TypeScript and Rust heights disagree at a face seam.
- The pinned toolchain will not install, or the change needs a newer Rust edition.
- The row asks for threads, SIMD or a feature the pinned target does not support.
