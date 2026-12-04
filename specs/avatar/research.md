# CITY-AVATAR — Research

Findings that support the decisions in [plan.md](plan.md), stated in this platform's terms.

## Physics: the Jolt engine behind our adapter

Decision: Jolt Physics, through the pinned single-thread WebAssembly build of `jolt-physics`, behind `src/engine/physics/jolt/`. It replaces the bounded kinematic solver and the hand-written module under `src/game/physics/collisions/`.

- The earlier decision held while the city had no stacking, joints or ragdolls. Combat, ragdolls, destruction and explosions now exist, so its own revisit trigger fired.
- The engine gives a virtual character with stairs, slopes and moving ground, a wheeled vehicle controller with engine, gearbox and tyre curves, sensors, ragdolls and swing-twist joints.
- The cost the earlier decision named is real: a download of about 1 to 2 MB and an asynchronous start. `CITY-ARCH-R020.7` measures both, and `CITY-PERF-R014.1` sets the budget per profile.
- The float risk is handled by one pinned WebAssembly binary and a cross-engine digest fixture (`CITY-ARCH-R020.4`). A save holds our records, never an engine state blob.
- Our types (`CollisionWorld`, `Hit`, `CharacterState`, `VehicleState`) stay the interface, so game rules never see an engine type (constitution R-XIII).
- Each active frame owns one engine world, so a moving vessel's interior is a static world for the walker inside it (`CITY-ARCH-R003`).

## Cameras

Decision: one rig with one camera per mode and a shared sphere cast.

- One sphere cast against the collision world serves the street and chase cameras, so camera clipping has one fix.
