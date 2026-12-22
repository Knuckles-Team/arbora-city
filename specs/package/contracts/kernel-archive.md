# Contract — ground kernel archive

Provider: arbora-city CITY-PACKAGE-R015
Consumer: understory UNDERSTORY-SURFACES-R030.5

## Wire shape

The release of a tag holds `arbora-planet-kernel-<version>.tar.gz` and `kernel.json` with `{ version, recipe_versions: [string], bytes, sha256 }`. The archive holds the crate, its lock file, the decoded graphs and the generated shaders. A consumer pins the version and the SHA-256 in its own lock file and checks both before it unpacks.

## Refusal codes

- `KERNEL_ARCHIVE_MISMATCH`: the archive does not match its manifest.

## Authoritative types

The public functions of the crate `planet-engine/`.

## Test vectors

`tests/package/kernelArchive.test.ts` (new) holds 1000 points with their expected samples. A consumer replays them against its own build.
