// CITY-RENDER-R009.1, R009.2, R009.4 — the particle system: seeded spawn within a tier cap, update, collide, compact
// spec: CITY-RENDER-R009.1
// spec: CITY-RENDER-R009.2
// spec: CITY-RENDER-R009.4

import { getParticleTypeDef, type ParticleTypeDef } from './define.js';

/** The live particle cap of each quality tier (R009.1). */
export const TIER_CAPS = { low: 2000, mid: 8000, high: 20000 } as const;
export type ParticleTier = keyof typeof TIER_CAPS;

/** Particles beyond this distance from the camera are not tested for collision (R009.4). */
export const COLLISION_RANGE_M = 50;
/** The bounce restitution of a type that bounces (R009.4). */
export const RESTITUTION = 0.3;

export interface Vec3 { x: number; y: number; z: number }

/** A registered collider: an axis-aligned box. */
export interface ParticleCollider { min: Vec3; max: Vec3 }

/** One collision, reported for splash effects (R009.4). */
export interface ParticleCollision { typeId: string; position: Vec3 }

/** The structure-of-arrays storage of one type's live particles, oldest first. */
export interface TypeStore {
  def: ParticleTypeDef;
  count: number;
  /**
   * The oldest `head` entries were dropped for room and are marked dead; the next compaction removes them. The live
   * particles are `[head, count)`, so dropping the oldest costs the dropped count, not the particles held.
   */
  head: number;
  pos: Float32Array; // xyz
  vel: Float32Array; // xyz
  age: Float32Array;
  /** Per particle, the size and rgba at the last update. */
  size: Float32Array;
  color: Float32Array; // rgba
  dead: Uint8Array;
}

const GROW = 256;

/** A seeded 32 bit generator (mulberry32). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStore(def: ParticleTypeDef, capacity: number): TypeStore {
  return {
    def,
    count: 0,
    head: 0,
    pos: new Float32Array(capacity * 3),
    vel: new Float32Array(capacity * 3),
    age: new Float32Array(capacity),
    size: new Float32Array(capacity),
    color: new Float32Array(capacity * 4),
    dead: new Uint8Array(capacity),
  };
}

function grow(store: TypeStore, needed: number): TypeStore {
  if (needed <= store.age.length) return store;
  const capacity = Math.max(needed, store.age.length + GROW);
  const next = makeStore(store.def, capacity);
  next.count = store.count;
  next.head = store.head;
  next.pos.set(store.pos.subarray(0, store.count * 3));
  next.vel.set(store.vel.subarray(0, store.count * 3));
  next.age.set(store.age.subarray(0, store.count));
  next.size.set(store.size.subarray(0, store.count));
  next.color.set(store.color.subarray(0, store.count * 4));
  next.dead.set(store.dead.subarray(0, store.count));
  return next;
}

/** Drop the `n` oldest live particles of a store: mark them dead, which the next compaction removes. */
function dropOldest(store: TypeStore, n: number): void {
  const k = Math.min(n, store.count - store.head);
  if (k <= 0) return;
  store.dead.fill(1, store.head, store.head + k);
  store.head += k;
}

export interface ParticleSystem {
  readonly tier: ParticleTier;
  readonly cap: number;
  /** Create `count` particles of a type at `origin`, with a seeded spread. Returns how many were made. */
  spawnParticles(typeId: string, origin: Vec3, count: number): number;
  /** Advance every particle by `dt` seconds: move, gravity, drag, age, fade, shrink, collide, then compact. */
  updateParticles(dt: number, camera?: Vec3): void;
  /** Remove the particles marked dead, keeping order. Returns how many were removed. */
  destroyDeadParticles(): number;
  /** The live count over every type. */
  liveCount(): number;
  /** The stores of the types that have live particles, for the renderer. */
  stores(): TypeStore[];
  addCollider(collider: ParticleCollider): void;
  /** The ground height at x, z; a particle below it collides. Defaults to 0. */
  setGround(height: (x: number, z: number) => number): void;
  /** Collisions since the last call, for splash effects. */
  takeCollisions(): ParticleCollision[];
}

/** Create the one particle system of a session. `seed` makes every spread repeat. */
export function createParticleSystem(tier: ParticleTier, seed = 1): ParticleSystem {
  const cap = TIER_CAPS[tier];
  const random = rng(seed);
  const types = new Map<string, TypeStore>();
  const colliders: ParticleCollider[] = [];
  let ground: (x: number, z: number) => number = () => 0;
  let collisions: ParticleCollision[] = [];

  const live = (): number => {
    let n = 0;
    for (const s of types.values()) n += s.count - s.head;
    return n;
  };

  return {
    tier,
    cap,
    spawnParticles(typeId, origin, count) {
      const def = getParticleTypeDef(typeId);
      if (!def) throw new Error(`PARTICLE_TYPE_UNKNOWN: ${typeId}`);
      let store = types.get(typeId) ?? makeStore(def, GROW);
      // beyond the cap the oldest of the same type go first; a type with none cannot make room
      const over = live() + count - cap;
      if (over > 0) dropOldest(store, over);
      const room = Math.max(0, cap - live());
      const n = Math.min(count, room);
      store = grow(store, store.count + n);
      types.set(typeId, store);
      const spread = 0.3;
      for (let k = 0; k < n; k++) {
        const i = store.count++;
        const angle = random() * Math.PI * 2;
        const speed = def.velocityRange.min + random() * (def.velocityRange.max - def.velocityRange.min);
        const dx = Math.sin(angle) * spread;
        const dz = Math.cos(angle) * spread;
        const dy = 1 + (random() - 0.5) * spread * 2;
        const len = Math.hypot(dx, dy, dz) || 1;
        // behaviours of define.ts: 1 falls, others rise or burst along the spread
        const down = def.behavior === 1 ? -1 : 1;
        store.pos[i * 3] = origin.x + (random() - 0.5) * 0.05;
        store.pos[i * 3 + 1] = origin.y + (random() - 0.5) * 0.05;
        store.pos[i * 3 + 2] = origin.z + (random() - 0.5) * 0.05;
        store.vel[i * 3] = (dx / len) * speed;
        store.vel[i * 3 + 1] = (dy / len) * speed * down;
        store.vel[i * 3 + 2] = (dz / len) * speed;
        store.age[i] = 0;
        store.size[i] = def.startSize;
        store.color[i * 4] = def.startColor.r;
        store.color[i * 4 + 1] = def.startColor.g;
        store.color[i * 4 + 2] = def.startColor.b;
        store.color[i * 4 + 3] = def.startColor.a;
        store.dead[i] = 0;
      }
      return n;
    },

    updateParticles(dt, camera) {
      const rangeSq = COLLISION_RANGE_M * COLLISION_RANGE_M;
      for (const store of types.values()) {
        const def = store.def;
        const { pos, vel, age, size, color, dead } = store;
        const keep = Math.max(0, 1 - def.drag * dt);
        const gravityDt = def.gravity * dt;
        const { startSize, endSize, lifetime, onCollide } = def;
        const sc = def.startColor;
        const ec = def.endColor;
        const dSize = endSize - startSize;
        const dr = ec.r - sc.r;
        const dg = ec.g - sc.g;
        const db = ec.b - sc.b;
        const da = ec.a - sc.a;
        const n = store.count;
        for (let i = 0; i < n; i++) {
          if (dead[i]) continue;
          const i3 = i * 3;
          const i4 = i * 4;
          // every stored value is rounded to float32 before it is read again, as the arrays hold it
          const vy = Math.fround(Math.fround(vel[i3 + 1] - gravityDt) * keep);
          const vx = Math.fround(vel[i3] * keep);
          const vz = Math.fround(vel[i3 + 2] * keep);
          vel[i3] = vx;
          vel[i3 + 1] = vy;
          vel[i3 + 2] = vz;
          const x = Math.fround(pos[i3] + vx * dt);
          const y = Math.fround(pos[i3 + 1] + vy * dt);
          const z = Math.fround(pos[i3 + 2] + vz * dt);
          pos[i3] = x;
          pos[i3 + 1] = y;
          pos[i3 + 2] = z;
          const a = Math.fround(age[i] + dt);
          age[i] = a;
          const t = Math.min(1, a / lifetime);
          size[i] = startSize + dSize * t;
          color[i4] = sc.r + dr * t;
          color[i4 + 1] = sc.g + dg * t;
          color[i4 + 2] = sc.b + db * t;
          // alpha is 1 minus age over lifetime, scaled by the type's own alpha
          color[i4 + 3] = (1 - t) * (sc.a + da * t);
          if (a >= lifetime) {
            dead[i] = 1;
            continue;
          }
          if (camera) {
            const cx = x - camera.x;
            const cy = y - camera.y;
            const cz = z - camera.z;
            if (cx * cx + cy * cy + cz * cz > rangeSq) continue;
          }
          const floor = ground(x, z);
          let hit = y < floor;
          let hitY = floor;
          if (!hit) {
            for (let c = 0; c < colliders.length; c++) {
              const box = colliders[c];
              if (x >= box.min.x && x <= box.max.x && y >= box.min.y && y <= box.max.y && z >= box.min.z && z <= box.max.z) {
                hit = true;
                hitY = box.max.y;
                break;
              }
            }
          }
          if (!hit) continue;
          collisions.push({ typeId: def.id, position: { x, y: hitY, z } });
          if (onCollide === 'die') dead[i] = 1;
          else {
            pos[i3 + 1] = hitY;
            if (onCollide === 'bounce') vel[i3 + 1] = Math.abs(vel[i3 + 1]) * RESTITUTION;
            else vel[i3 + 1] = 0;
          }
        }
      }
      this.destroyDeadParticles();
    },

    destroyDeadParticles() {
      let removed = 0;
      for (const s of types.values()) {
        const { pos, vel, age, size, color, dead } = s;
        const n = s.count;
        s.head = 0;
        let r = dead.subarray(0, n).indexOf(1);
        if (r < 0) continue;
        // move each run of live particles down over the dead ones before it, in bulk
        let w = r;
        while (r < n) {
          while (r < n && dead[r]) {
            removed++;
            r++;
          }
          let end = r;
          while (end < n && !dead[end]) end++;
          if (end > r) {
            if (w !== r) {
              pos.copyWithin(w * 3, r * 3, end * 3);
              vel.copyWithin(w * 3, r * 3, end * 3);
              age.copyWithin(w, r, end);
              size.copyWithin(w, r, end);
              color.copyWithin(w * 4, r * 4, end * 4);
            }
            w += end - r;
            r = end;
          }
        }
        dead.fill(0, 0, n);
        s.count = w;
      }
      return removed;
    },

    liveCount: live,
    stores() {
      // the renderer reads `[0, count)`: entries dropped for room leave first
      for (const s of types.values()) if (s.head > 0) this.destroyDeadParticles();
      return [...types.values()].filter((s) => s.count > 0);
    },
    addCollider: (c) => void colliders.push(c),
    setGround: (h) => {
      ground = h;
    },
    takeCollisions: () => {
      const out = collisions;
      collisions = [];
      return out;
    },
  };
}
