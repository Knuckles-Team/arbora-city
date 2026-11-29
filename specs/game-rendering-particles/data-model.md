# GAME-RENDERING-PARTICLES — Data model

Types this spec's rows add or use, by the file that owns them.

- `ParticleBehavior` (type) in `src/game/rendering/particles/define.ts`.
- `ParticleTextureMode` (type) in `src/game/rendering/particles/define.ts`.
- `ParticleTypeDef` (interface) in `src/game/rendering/particles/define.ts`.
- `Particle` (interface) in `src/game/rendering/particles/spawn.ts`.
- `SpawnConfig` (interface) in `src/game/rendering/particles/spawn.ts`.
- `ParticlePool` (class) in `src/game/rendering/particles/spawn.ts`.
- `ParticleUpdateConfig` (interface) in `src/game/rendering/particles/update.ts`.
- `ParticleVertex` (interface) in `src/game/rendering/particles/render.ts`.
- `ParticleRenderBatch` (interface) in `src/game/rendering/particles/render.ts`.
- `DestructionStrategy` (type) in `src/game/rendering/particles/destroy.ts`.
- `DestructionStats` (interface) in `src/game/rendering/particles/destroy.ts`.
- `CollisionObject` (interface) in `src/game/rendering/particles/collision.ts`.
- `CollisionResult` (interface) in `src/game/rendering/particles/collision.ts`.
- `FadeCurve` (type) in `src/game/rendering/particles/fade.ts`.
- `FadeConfig` (interface) in `src/game/rendering/particles/fade.ts`.
- `SizeMode` (type) in `src/game/rendering/particles/size.ts`.
- `SizeConfig` (interface) in `src/game/rendering/particles/size.ts`.
- Every record is plain data owned by `src/game/rendering/particles/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
