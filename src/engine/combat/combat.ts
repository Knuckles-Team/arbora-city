/**
 * @file combat.ts
 * @description First-person combat system with weapons, health, cover, and enemy AI.
 *
 * Implements the combat layer for Arbora City:
 * - Weapon system with 6 weapon types
 * - Health and shield mechanics
 * - Enemy AI with detection and cover-seeking
 * - Cover system with peek/lean
 * - Kill scoring and multi-kill bonuses
 *
 * Spec: CITY-COMBAT (first-person combat system)
 */

// ─────────────────────────────────────────────
// Weapon Types and Stats
// ─────────────────────────────────────────────

export type WeaponType = 'handgun' | 'smg' | 'assault_rifle' | 'shotgun' | 'sniper_rifle' | 'explosive'

export interface WeaponStats {
  damage: number       // 10-100 base damage
  fireRate: number     // rounds per minute
  recoil: number       // 0.1-0.8 camera offset multiplier
  accuracy: number     // 0.0-1.0 (1.0 = no spread)
  magazineSize: number // rounds per magazine
  reserveAmmo: number  // reserve ammo when magazine is empty
  effectiveRange: number // meters
  spreadAngle: number  // max spread angle in degrees when hip-firing
  adZoom: number       // zoom multiplier when aiming down sights
  reloadTime: number   // seconds
  muzzleFlashIntensity: number // 0.0-1.0
  shellCasingSpeed: number     // m/s
}

export const WEAPON_STATS: Record<WeaponType, WeaponStats> = {
  handgun: {
    damage: 25,
    fireRate: 300, // ~200 RPM effective
    recoil: 0.15,
    accuracy: 0.85,
    magazineSize: 12,
    reserveAmmo: 48,
    effectiveRange: 100,
    spreadAngle: 3.0,
    adZoom: 1.5,
    reloadTime: 1.5,
    muzzleFlashIntensity: 0.4,
    shellCasingSpeed: 8,
  },
  smg: {
    damage: 15,
    fireRate: 900,
    recoil: 0.25,
    accuracy: 0.70,
    magazineSize: 30,
    reserveAmmo: 120,
    effectiveRange: 80,
    spreadAngle: 5.0,
    adZoom: 1.3,
    reloadTime: 2.0,
    muzzleFlashIntensity: 0.5,
    shellCasingSpeed: 10,
  },
  assault_rifle: {
    damage: 30,
    fireRate: 600,
    recoil: 0.35,
    accuracy: 0.80,
    magazineSize: 30,
    reserveAmmo: 90,
    effectiveRange: 200,
    spreadAngle: 2.5,
    adZoom: 1.4,
    reloadTime: 2.5,
    muzzleFlashIntensity: 0.6,
    shellCasingSpeed: 12,
  },
  shotgun: {
    damage: 80, // per pellet at close range
    fireRate: 60,
    recoil: 0.8,
    accuracy: 0.90,
    magazineSize: 8,
    reserveAmmo: 24,
    effectiveRange: 30,
    spreadAngle: 25.0,
    adZoom: 1.2,
    reloadTime: 3.0,
    muzzleFlashIntensity: 0.8,
    shellCasingSpeed: 6,
  },
  sniper_rifle: {
    damage: 100,
    fireRate: 30,
    recoil: 0.6,
    accuracy: 0.99,
    magazineSize: 5,
    reserveAmmo: 20,
    effectiveRange: 1000,
    spreadAngle: 0.5,
    adZoom: 4.0,
    reloadTime: 3.5,
    muzzleFlashIntensity: 0.9,
    shellCasingSpeed: 15,
  },
  explosive: {
    damage: 100,
    fireRate: 20,
    recoil: 0.5,
    accuracy: 0.70,
    magazineSize: 1,
    reserveAmmo: 4,
    effectiveRange: 500,
    spreadAngle: 2.0,
    adZoom: 2.0,
    reloadTime: 4.0,
    muzzleFlashIntensity: 1.0,
    shellCasingSpeed: 0, // no shell casing for explosives
  },
}

export interface Weapon {
  type: WeaponType
  stats: WeaponStats
  currentAmmo: number
  reserveAmmo: number
  isReloading: boolean
  reloadProgress: number
  lastFireTime: number
}

// ─────────────────────────────────────────────
// Health and Shields
// ─────────────────────────────────────────────

export interface HealthState {
  hp: number           // current health
  maxHp: number        // maximum health
  shields: number      // current shields
  maxShields: number   // maximum shields
  regenDelay: number   // seconds before regen starts after taking damage
  regenRate: number    // HP per second
  lastDamageTime: number
  isDead: boolean
}

export function createHealthState(maxHp = 100, maxShields = 50): HealthState {
  return {
    hp: maxHp,
    maxHp,
    shields: maxShields,
    maxShields,
    regenDelay: 5,
    regenRate: 2,
    lastDamageTime: 0,
    isDead: false,
  }
}

export function applyDamage(health: HealthState, damage: number, time: number, isHeadshot = false): number {
  if (health.isDead) return 0

  const actualDamage = isHeadshot ? damage * 2 : damage
  let remainingDamage = actualDamage

  // Shields absorb first
  if (health.shields > 0) {
    const absorbed = Math.min(health.shields, remainingDamage)
    health.shields -= absorbed
    remainingDamage -= absorbed
  }

  // Remaining damage to HP
  if (remainingDamage > 0) {
    health.hp = Math.max(0, health.hp - remainingDamage)
  }

  health.lastDamageTime = time

  if (health.hp <= 0) {
    health.isDead = true
  }

  return actualDamage
}

export function updateHealthRegen(health: HealthState, time: number): void {
  if (health.isDead) return
  if (health.hp >= health.maxHp) return
  if (time - health.lastDamageTime < health.regenDelay) return

  health.hp = Math.min(health.maxHp, health.hp + health.regenRate * (1 / 60)) // Assuming 60fps
}

export function useHealingItem(health: HealthState, healAmount: number = 50): number {
  if (health.isDead) return 0
  const healed = Math.min(health.maxHp - health.hp, healAmount)
  health.hp += healed
  return healed
}

// ─────────────────────────────────────────────
// Cover System
// ─────────────────────────────────────────────

export type CoverState = 'none' | 'entered' | 'peeking' | 'suppressed'
export type PeekDirection = 'left' | 'right' | 'none'

export interface CoverPosition {
  x: number
  z: number
  coverNormal: { x: number; z: number } // direction the cover faces
  coverHeight: number
}

export interface CoverSystem {
  state: CoverState
  peekDirection: PeekDirection
  currentCover: CoverPosition | null
  damageReduction: number // 0.0-1.0 (1.0 = no damage received)
  suppressionTimer: number
  autoCoverTriggered: boolean
}

export function createCoverSystem(): CoverSystem {
  return {
    state: 'none',
    peekDirection: 'none',
    currentCover: null,
    damageReduction: 0,
    suppressionTimer: 0,
    autoCoverTriggered: false,
  }
}

export function enterCover(cover: CoverSystem, position: CoverPosition): void {
  cover.state = 'entered'
  cover.currentCover = position
  cover.damageReduction = 0.7 // 70% damage reduction
  cover.peekDirection = 'none'
}

export function peekLeft(cover: CoverSystem): void {
  if (cover.state !== 'entered') return
  cover.state = 'peeking'
  cover.peekDirection = 'left'
  cover.damageReduction = 0.5 // 50% damage reduction while peeking
}

export function peekRight(cover: CoverSystem): void {
  if (cover.state !== 'entered') return
  cover.state = 'peeking'
  cover.peekDirection = 'right'
  cover.damageReduction = 0.5
}

export function exitCover(cover: CoverSystem): void {
  cover.state = 'none'
  cover.peekDirection = 'none'
  cover.currentCover = null
  cover.damageReduction = 0
}

export function applySuppression(cover: CoverSystem, _damage: number, _time: number): void {
  cover.suppressionTimer = Math.max(cover.suppressionTimer, 2.0)
  cover.state = 'suppressed'
  cover.damageReduction = 0

  // Auto-cover if there's nearby cover
  cover.autoCoverTriggered = true
}

export function updateCover(cover: CoverSystem, dt: number): void {
  cover.suppressionTimer = Math.max(0, cover.suppressionTimer - dt)

  if (cover.suppressionTimer <= 0 && cover.state === 'suppressed') {
    if (cover.autoCoverTriggered && cover.currentCover) {
      cover.state = 'entered'
      cover.autoCoverTriggered = false
    } else {
      exitCover(cover)
    }
  }
}

// ─────────────────────────────────────────────
// Enemy AI
// ─────────────────────────────────────────────

export type EnemyState = 'idle' | 'alert' | 'patrolling' | 'engaging' | 'seeking_cover' | 'calling_reinforcements'

export interface EnemyAI {
  id: string
  health: HealthState
  weapon: Weapon
  state: EnemyState
  detectionRadius: number
  accuracy: number
  position: { x: number; z: number }
  coverTarget: CoverPosition | null
  reinforcementCount: number
  lastAlertTime: number
  lastShotTime: number
}

export function createEnemyAI(id: string, position: { x: number; z: number }): EnemyAI {
  return {
    id,
    health: createHealthState(80, 30),
    weapon: createWeapon('assault_rifle'),
    state: 'idle',
    detectionRadius: 30,
    accuracy: 0.5,
    position,
    coverTarget: null,
    reinforcementCount: 0,
    lastAlertTime: 0,
    lastShotTime: 0,
  }
}

export function updateEnemyAI(
  enemy: EnemyAI,
  playerPosition: { x: number; z: number },
  time: number,
  nearbyCovers: CoverPosition[],
): void {
  const distanceToPlayer = Math.sqrt(
    (enemy.position.x - playerPosition.x) ** 2 + (enemy.position.z - playerPosition.z) ** 2,
  )

  // Detection
  if (enemy.state === 'idle' && distanceToPlayer <= enemy.detectionRadius) {
    enemy.state = 'alert'
    enemy.lastAlertTime = time
    return
  }

  // Engaging player
  if (enemy.state === 'alert' && distanceToPlayer <= enemy.detectionRadius * 2) {
    enemy.state = 'engaging'
    return
  }

  // Seeking cover when damaged
  if (enemy.health.hp < enemy.health.maxHp * 0.3 && enemy.state !== 'seeking_cover') {
    enemy.state = 'seeking_cover'
    // Find nearest cover
    if (nearbyCovers.length > 0) {
      let nearestCover = nearbyCovers[0]
      let nearestDist = distanceToCover(enemy.position, nearbyCovers[0])
      for (const cover of nearbyCovers.slice(1)) {
        const d = distanceToCover(enemy.position, cover)
        if (d < nearestDist) {
          nearestDist = d
          nearestCover = cover
        }
      }
      enemy.coverTarget = nearestCover
    }
    return
  }

  // Calling reinforcements
  if (enemy.state === 'seeking_cover' && enemy.reinforcementCount === 0 && nearbyCovers.length > 0) {
    enemy.state = 'calling_reinforcements'
    enemy.reinforcementCount = 2 // Call 2 reinforcements
    return
  }

  // Fallback: patrol
  if (distanceToPlayer > enemy.detectionRadius * 3) {
    enemy.state = 'patrolling'
  }
}

export function enemyFire(enemy: EnemyAI, time: number): { hit: boolean; damage: number } {
  if (enemy.weapon.isReloading) return { hit: false, damage: 0 }
  if (time - enemy.lastShotTime < 60 / enemy.weapon.stats.fireRate) return { hit: false, damage: 0 }

  enemy.lastShotTime = time
  enemy.weapon.currentAmmo--

  // Distance-based accuracy (simplified: closer = more accurate for enemy AI)
  const hitChance = enemy.accuracy * 0.5

  const hit = Math.random() < hitChance
  const damage = hit ? enemy.weapon.stats.damage : 0

  if (enemy.weapon.currentAmmo <= 0 && enemy.weapon.reserveAmmo > 0) {
    enemy.weapon.isReloading = true
  }

  return { hit, damage }
}

// ─────────────────────────────────────────────
// Weapon Management
// ─────────────────────────────────────────────

export function createWeapon(type: WeaponType): Weapon {
  const stats = WEAPON_STATS[type]
  return {
    type,
    stats,
    currentAmmo: stats.magazineSize,
    reserveAmmo: stats.reserveAmmo,
    isReloading: false,
    reloadProgress: 0,
    lastFireTime: 0,
  }
}

export function canFire(weapon: Weapon, time: number): boolean {
  if (weapon.isReloading) return false
  if (weapon.currentAmmo <= 0) return false
  return time - weapon.lastFireTime >= 60 / weapon.stats.fireRate
}

export function fireWeapon(weapon: Weapon, time: number): { recoil: number; spread: number } {
  if (!canFire(weapon, time)) return { recoil: 0, spread: 0 }

  weapon.lastFireTime = time
  weapon.currentAmmo--

  // Calculate recoil
  const recoil = weapon.stats.recoil * (1 + Math.random() * 0.2)

  // Calculate spread based on accuracy
  const maxSpread = weapon.stats.spreadAngle * (1 - weapon.stats.accuracy)
  const spread = Math.random() * maxSpread

  // Auto-reload if empty
  if (weapon.currentAmmo <= 0 && weapon.reserveAmmo > 0) {
    startReload(weapon)
  }

  return { recoil, spread }
}

export function startReload(weapon: Weapon): void {
  weapon.isReloading = true
  weapon.reloadProgress = 0
}

export function updateReload(weapon: Weapon, dt: number): { completed: boolean } {
  if (!weapon.isReloading) return { completed: false }

  weapon.reloadProgress += dt
  if (weapon.reloadProgress >= weapon.stats.reloadTime) {
    // Reload complete
    const needed = weapon.stats.magazineSize - weapon.currentAmmo
    const available = Math.min(needed, weapon.reserveAmmo)
    weapon.currentAmmo += available
    weapon.reserveAmmo -= available
    weapon.isReloading = false
    weapon.reloadProgress = 0
    return { completed: true }
  }
  return { completed: false }
}

// ─────────────────────────────────────────────
// Scoring System
// ─────────────────────────────────────────────

export interface KillEntry {
  attacker: string
  victim: string
  isHeadshot: boolean
  weaponType: WeaponType
  distance: number
  time: number
}

export interface ScoringState {
  playerScore: number
  playerKills: number
  playerHeadshots: number
  playerMultiKills: number
  kills: KillEntry[]
  multiKillStreak: number
  lastKillTime: number
}

export function createScoringState(): ScoringState {
  return {
    playerScore: 0,
    playerKills: 0,
    playerHeadshots: 0,
    playerMultiKills: 0,
    kills: [],
    multiKillStreak: 0,
    lastKillTime: 0,
  }
}

export function recordKill(
  scoring: ScoringState,
  victimId: string,
  isHeadshot: boolean,
  weaponType: WeaponType,
  time: number,
  distance: number,
): { score: number; announcement?: string } {
  scoring.playerKills++
  if (isHeadshot) scoring.playerHeadshots++

  let points = 100
  if (isHeadshot) points = 150

  // Multi-kill bonus
  if (time - scoring.lastKillTime < 5) {
    scoring.multiKillStreak++
    if (scoring.multiKillStreak >= 3) {
      const bonus = scoring.multiKillStreak * 50
      points += bonus
      scoring.playerMultiKills++
      const names = ['Double Kill', 'Triple Kill', 'Ultra Kill', 'Rampage', 'Unstoppable!']
      const announcement = names[Math.min(Math.floor(scoring.multiKillStreak / 2), names.length - 1)]
      return { score: points, announcement }
    }
  } else {
    scoring.multiKillStreak = 0
  }

  scoring.lastKillTime = time
  scoring.playerScore += points

  scoring.kills.push({
    attacker: 'player',
    victim: victimId,
    isHeadshot,
    weaponType,
    distance,
    time,
  })

  return { score: points }
}

export function resetKills(scoring: ScoringState): void {
  scoring.kills = []
  scoring.multiKillStreak = 0
  scoring.lastKillTime = 0
}

// ─────────────────────────────────────────────
// Combat Manager (unifies all systems)
// ─────────────────────────────────────────────

export interface CombatManager {
  playerWeapon: Weapon
  playerHealth: HealthState
  playerCover: CoverSystem
  playerScoring: ScoringState
  enemies: EnemyAI[]
  nearbyCovers: CoverPosition[]
}

export function createCombatManager(): CombatManager {
  return {
    playerWeapon: createWeapon('handgun'),
    playerHealth: createHealthState(),
    playerCover: createCoverSystem(),
    playerScoring: createScoringState(),
    enemies: [],
    nearbyCovers: [],
  }
}

export function updateCombat(combat: CombatManager, dt: number, time: number): void {
  // Update player health regen
  updateHealthRegen(combat.playerHealth, time)

  // Update player weapon reload
  updateReload(combat.playerWeapon, dt)

  // Update cover system
  updateCover(combat.playerCover, dt)

  // Update all enemies
  for (const enemy of combat.enemies) {
    updateEnemyAI(
      enemy,
      { x: 0, z: 0 }, // Player at origin for testing
      time,
      combat.nearbyCovers,
    )
  }
}

// ─────────────────────────────────────────────
// Utility functions
// ─────────────────────────────────────────────

function distanceToCover(position: { x: number; z: number }, cover: CoverPosition): number {
  return Math.sqrt(
    (position.x - cover.x) ** 2 + (position.z - cover.z) ** 2,
  )
}
