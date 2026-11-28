# CITY-AVATAR — Research

Findings that support the decisions in [plan.md](plan.md), stated in this platform's terms.

## Physics: a bounded kinematic solver of our own

Decision: a small kinematic layer in `src/engine/physics/` instead of a general rigid-body engine compiled to WebAssembly.

- The city needs few contact kinds: a capsule against boxes, ribbons, cylinders and a heightfield; wheels and hulls against the same; aircraft in open air.
- No stacking, joints or ragdolls are needed, because the city has no combat and no destructible scenery.
- A pure TypeScript solver runs inside the deterministic `step`, so replay covers physics with no foreign memory or async load.
- A general engine adds roughly 1 to 2 MB of WebAssembly, an async start and float behaviour we do not control across builds, which risks replay digests.
- The solver is bounded: four shape kinds, three vehicle models and a fixed iteration cap of 4 per substep.
- Revisit when a row needs joints, stacking or more than 2000 dynamic bodies; then a compiled engine behind the same `CollisionWorld` interface replaces it.

## Cameras

Decision: one rig with one camera per mode and a shared sphere cast.

- One sphere cast against the collision world serves the street and chase cameras, so camera clipping has one fix.
