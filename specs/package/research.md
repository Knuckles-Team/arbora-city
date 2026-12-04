# CITY-PACKAGE research

Findings that support decisions in plan.md, in this platform's terms.

## The GLB guarantee starts at a boundary commit

Question: the extraction promised that no GLB is committed anywhere in the
imported history. The merge `9695d54` of the `city` branch brought GLB files
into history in commits `cc33668` and `c0b103f`. How is the rule kept?

Resolution: `CITY-PACKAGE-R002.1` now states what is true and enforceable.
No GLB is tracked at `HEAD`, and no commit on `main` after the declared
boundary commit `9695d54` adds one. A history rewrite of a published
repository was rejected: it changes every commit id after the rewrite point,
breaks open pull requests and every consumer's clone, and the spec rows and
trailers cite commit ids. The kit is a CI-built artifact, so the files stay
out of the tree and the history cost is paid once.

Consequences: `tests/package/extraction.test.ts` checks the tree and the range
`9695d54..HEAD`; the CI job `kit-artifacts-untracked` checks the tree on every
push.

## Upstream projects need a registry, not only vendored copies

Question: `CITY-PACKAGE-R005` covers reference code copied into `third_party/`. Physics, navigation and asset tools now enter as npm packages, pinned tools and authoring applications. Where are their licences and tiers checked?

Resolution: `CITY-PACKAGE-R013` adds `.config/upstream.json` and one test. The tiers come from constitution R-XIII. Licences were read from each upstream licence file: Jolt Physics and JoltPhysics.js MIT, recastnavigation Zlib, recast-navigation-js MIT, meshoptimizer MIT, Material Maker MIT, FastNoise2 MIT, Effekseer and its web runtime MIT, ozz-animation MIT, Terrain3D MIT, godot_voxel MIT and The Forge Apache-2.0. The KTX-Software encoder is Apache-2.0. Material Maker's licence puts no restriction on exported maps.

Consequences: a shipped binary carries the notices of every project compiled into it, so the Recast entry needs both the Zlib and the MIT text. Authoring tools ship nothing, so they need a registry entry but no notice.
