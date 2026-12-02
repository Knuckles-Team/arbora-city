/**
 * @file warpEffects.ts
 * @description Warp visual effects and fast travel visuals for Arbora City.
 *
 * Implements:
 * - Warp factor visual progression (static → streaks → tunnel)
 * - Warp effect parameters (direction, acceleration, gravity lensing)
 * - Warp visual toggle (enable/disable)
 * - Warp speed transitions (smooth enter/exit)
 * - Warp audio (engine roar, Doppler shift)
 * - Mobile optimization
 *
 * Spec: CITY-WARP (warp visual effects and fast travel visuals)
 */

// ─────────────────────────────────────────────
// Warp Factor and Visual Profiles
// ─────────────────────────────────────────────

export type WarpFactor = 1 | 10 | 100 | 1000

export interface WarpVisualProfile {
  starStretch: number
  blueShiftIntensity: number
  tunnelConvergence: number
  timeDilationPulse: number
  starDensity: number
  streakColor: number
  fieldOfView: number
}

export const WARP_PROFILES: Record<WarpFactor, WarpVisualProfile> = {
  1: { starStretch: 0, blueShiftIntensity: 0, tunnelConvergence: 0, timeDilationPulse: 0, starDensity: 1, streakColor: 0, fieldOfView: 70 },
  10: { starStretch: 5, blueShiftIntensity: 0.1, tunnelConvergence: 0.05, timeDilationPulse: 0, starDensity: 0.8, streakColor: 220, fieldOfView: 70 },
  100: { starStretch: 100, blueShiftIntensity: 0.4, tunnelConvergence: 0.3, timeDilationPulse: 0.1, starDensity: 0.4, streakColor: 240, fieldOfView: 80 },
  1000: { starStretch: 500, blueShiftIntensity: 0.8, tunnelConvergence: 0.9, timeDilationPulse: 0.5, starDensity: 0.1, streakColor: 260, fieldOfView: 90 },
}

// ─────────────────────────────────────────────
// Warp State
// ─────────────────────────────────────────────

export type WarpState = 'idle' | 'entering' | 'at_warp' | 'exiting'

export interface WarpVisualState {
  state: WarpState
  targetWarpFactor: WarpFactor
  currentWarpFactor: number
  transitionProgress: number
  isEffectEnabled: boolean
  shipDirection: { x: number; z: number }
  gravityLensingNearby: boolean
  gravityLensingStrength: number
}

export function createWarpVisualState(): WarpVisualState {
  return {
    state: 'idle', targetWarpFactor: 1, currentWarpFactor: 1,
    transitionProgress: 0, isEffectEnabled: true,
    shipDirection: { x: 0, z: 1 },
    gravityLensingNearby: false, gravityLensingStrength: 0,
  }
}

function clampWarpFactor(n: number): WarpFactor {
  if (n < 5) return 1
  if (n < 50) return 10
  if (n < 500) return 100
  return 1000
}

export function updateWarpVisual(
  warp: WarpVisualState,
  targetWarpFactor: WarpFactor,
  direction: { x: number; z: number },
  dt: number,
  gravityNearby: boolean,
  gravityStrength: number,
): { transitionComplete: boolean } {
  warp.shipDirection = { x: direction.x, z: direction.z }
  warp.gravityLensingNearby = gravityNearby
  warp.gravityLensingStrength = Math.min(1, gravityStrength)
  warp.targetWarpFactor = targetWarpFactor

  if (targetWarpFactor === 1) {
    warp.state = warp.state === 'idle' ? 'idle' : 'exiting'
  } else {
    warp.state = warp.state === 'at_warp' ? 'at_warp' : 'entering'
  }

  if (warp.state === 'idle') return { transitionComplete: true }

  const transitionSpeed = 0.5
  warp.transitionProgress += dt / transitionSpeed

  if (warp.transitionProgress >= 1) {
    warp.transitionProgress = 1
    if (targetWarpFactor === 1) {
      warp.state = 'idle'
      warp.currentWarpFactor = 1
      return { transitionComplete: true }
    } else {
      warp.state = 'at_warp'
      warp.currentWarpFactor = targetWarpFactor
      return { transitionComplete: true }
    }
  }

  const progress = warp.transitionProgress
  if (warp.state === 'entering') {
    warp.currentWarpFactor = Math.round(1 + (targetWarpFactor - 1) * easeInOutCubic(progress))
  } else {
    warp.currentWarpFactor = Math.round(warp.currentWarpFactor * (1 - easeInOutCubic(progress)))
    if (warp.currentWarpFactor < 1) warp.currentWarpFactor = 1
  }

  return { transitionComplete: false }
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

// ─────────────────────────────────────────────
// Star Field Rendering Data
// ─────────────────────────────────────────────

export interface StarFieldRenderData {
  stars: StarRenderData[]
  streaks: StreakRenderData[]
  tunnelEffect: TunnelEffectData | null
  blueShiftColor: { r: number; g: number; b: number }
  gravityLensing: GravityLensingData | null
}

export interface StarRenderData {
  x: number
  y: number
  brightness: number
  color: number
  size: number
}

export interface StreakRenderData {
  startX: number
  startY: number
  endX: number
  endY: number
  brightness: number
  color: number
  thickness: number
}

export interface TunnelEffectData {
  centerX: number
  centerY: number
  radius: number
  convergenceStrength: number
  timeDilationPulse: number
}

export interface GravityLensingData {
  centerX: number
  centerY: number
  radius: number
  distortionStrength: number
  lensHalo: number
}

export function generateStarFieldRenderData(
  warpFactor: number,
  numStars: number,
  screenCenter: { x: number; y: number },
  direction: { x: number; z: number },
  isEffectEnabled: boolean,
  maxStars: number,
  maxStreaks: number,
): StarFieldRenderData {
  if (!isEffectEnabled) {
    return { stars: generateStaticStars(Math.min(numStars, maxStars)), streaks: [], tunnelEffect: null, blueShiftColor: { r: 255, g: 255, b: 255 }, gravityLensing: null }
  }

  const factor = clampWarpFactor(warpFactor)
  const profile = WARP_PROFILES[factor]
  const effectiveStars = Math.min(Math.floor(numStars * profile.starDensity), maxStars)

  const stars: StarRenderData[] = []
  const streaks: StreakRenderData[] = []

  for (let i = 0; i < effectiveStars; i++) {
    const star = generateStar(i, effectiveStars, screenCenter, direction, profile)

    if (profile.starStretch > 0 && streaks.length < maxStreaks) {
      streaks.push({
        startX: star.x, startY: star.y,
        endX: star.x - direction.x * profile.starStretch / 1000,
        endY: star.y - direction.z * profile.starStretch / 1000,
        brightness: star.brightness, color: star.color + profile.streakColor,
        thickness: 1 + profile.starStretch / 50,
      })
    } else {
      stars.push(star)
    }
  }

  let tunnelEffect: TunnelEffectData | null = null
  if (factor >= 100 && profile.tunnelConvergence > 0) {
    tunnelEffect = {
      centerX: screenCenter.x, centerY: screenCenter.y,
      radius: 0.3, convergenceStrength: profile.tunnelConvergence,
      timeDilationPulse: profile.timeDilationPulse,
    }
  }

  const blueShift = profile.blueShiftIntensity
  const blueShiftColor: { r: number; g: number; b: number } = {
    r: Math.floor(255 * (1 - blueShift * 0.3)),
    g: Math.floor(255 * (1 - blueShift * 0.5)),
    b: 255,
  }

  return { stars, streaks, tunnelEffect, blueShiftColor, gravityLensing: null }
}

function generateStar(
  index: number, total: number, center: { x: number; y: number },
  direction: { x: number; z: number }, profile: WarpVisualProfile,
): StarRenderData {
  const angle = (index / total) * Math.PI * 2 + Math.random() * 0.5
  const radius = Math.random() * 0.45 + 0.05
  const baseX = center.x + Math.cos(angle) * radius
  const baseY = center.y + Math.sin(angle) * radius
  const stretchedX = baseX - direction.x * profile.starStretch * Math.random() / 500
  const stretchedY = baseY - direction.z * profile.starStretch * Math.random() / 500
  const blueShift = profile.blueShiftIntensity

  return {
    x: stretchedX, y: stretchedY,
    brightness: 0.3 + Math.random() * 0.7,
    color: 200 + Math.random() * 60 + blueShift * 40,
    size: 1 + Math.random() * 2,
  }
}

function generateStaticStars(count: number): StarRenderData[] {
  const stars: StarRenderData[] = []
  for (let i = 0; i < count; i++) {
    stars.push({ x: Math.random(), y: Math.random(), brightness: 0.2 + Math.random() * 0.8, color: 200 + Math.random() * 60, size: 1 + Math.random() * 2 })
  }
  return stars
}

// ─────────────────────────────────────────────
// Warp Audio
// ─────────────────────────────────────────────

export interface WarpAudioState {
  engineVolume: number
  enginePitch: number
  whooshVolume: number
  whooshPitch: number
  ambientPitch: number
  isPlaying: boolean
}

export function updateWarpAudio(
  audio: WarpAudioState,
  currentWarpFactor: number,
  state: WarpState,
  dt: number,
): void {
  const target = getAudioTargets(clampWarpFactor(currentWarpFactor))
  const speed = 5 * dt

  audio.engineVolume += (target.engineVolume - audio.engineVolume) * speed
  audio.enginePitch += (target.enginePitch - audio.enginePitch) * speed
  audio.whooshVolume += (target.whooshVolume - audio.whooshVolume) * speed
  audio.whooshPitch += (target.whooshPitch - audio.whooshPitch) * speed
  audio.ambientPitch += (target.ambientPitch - audio.ambientPitch) * speed

  audio.isPlaying = state === 'at_warp' || state === 'entering' || state === 'exiting'
}

function getAudioTargets(warpFactor: WarpFactor): {
  engineVolume: number; enginePitch: number; whooshVolume: number
  whooshPitch: number; ambientPitch: number
} {
  switch (warpFactor) {
    case 1: return { engineVolume: 0.05, enginePitch: 1.0, whooshVolume: 0, whooshPitch: 1.0, ambientPitch: 1.0 }
    case 10: return { engineVolume: 0.3, enginePitch: 1.2, whooshVolume: 0.2, whooshPitch: 1.1, ambientPitch: 1.05 }
    case 100: return { engineVolume: 0.7, enginePitch: 1.5, whooshVolume: 0.5, whooshPitch: 1.3, ambientPitch: 1.2 }
    case 1000: return { engineVolume: 1.0, enginePitch: 2.0, whooshVolume: 0.8, whooshPitch: 1.8, ambientPitch: 1.5 }
  }
}

// ─────────────────────────────────────────────
// Performance Optimization
// ─────────────────────────────────────────────

export interface WarpPerformanceConfig {
  maxStars: number
  maxStreaks: number
  shaderComplexity: number
  enableTunnelEffect: boolean
  enableBlueShift: boolean
  enableGravityLensing: boolean
}

export function getDefaultPerformanceConfig(isMobile: boolean): WarpPerformanceConfig {
  return {
    maxStars: isMobile ? 200 : 1000, maxStreaks: isMobile ? 50 : 300,
    shaderComplexity: isMobile ? 150 : 200,
    enableTunnelEffect: !isMobile, enableBlueShift: !isMobile, enableGravityLensing: !isMobile,
  }
}

export function getRenderDataForPerformance(
  renderData: StarFieldRenderData, config: WarpPerformanceConfig,
): StarFieldRenderData {
  let tunnelEffect = renderData.tunnelEffect
  if (tunnelEffect && !config.enableTunnelEffect) tunnelEffect = null

  return {
    stars: renderData.stars.slice(0, config.maxStars),
    streaks: renderData.streaks.slice(0, config.maxStreaks),
    tunnelEffect,
    blueShiftColor: config.enableBlueShift ? renderData.blueShiftColor : { r: 255, g: 255, b: 255 },
    gravityLensing: config.enableGravityLensing ? renderData.gravityLensing : null,
  }
}

// ─────────────────────────────────────────────
// Warp Manager
// ─────────────────────────────────────────────

export interface WarpManager {
  visualState: WarpVisualState
  audioState: WarpAudioState
  performanceConfig: WarpPerformanceConfig
  lastRenderData: StarFieldRenderData | null
}

export function createWarpManager(isMobile = false): WarpManager {
  return {
    visualState: createWarpVisualState(),
    audioState: { engineVolume: 0, enginePitch: 1, whooshVolume: 0, whooshPitch: 1, ambientPitch: 1, isPlaying: false },
    performanceConfig: getDefaultPerformanceConfig(isMobile),
    lastRenderData: null,
  }
}

export function updateWarpManager(
  manager: WarpManager,
  targetWarpFactor: WarpFactor,
  direction: { x: number; z: number },
  dt: number,
  gravityNearby: boolean,
  gravityStrength: number,
): void {
  const visualResult = updateWarpVisual(manager.visualState, targetWarpFactor, direction, dt, gravityNearby, gravityStrength)

  updateWarpAudio(manager.audioState, manager.visualState.currentWarpFactor, manager.visualState.state, dt)

  if (manager.visualState.state !== 'idle' || visualResult.transitionComplete) {
    const renderData = generateStarFieldRenderData(
      manager.visualState.currentWarpFactor,
      manager.performanceConfig.maxStars,
      { x: 0.5, y: 0.5 }, direction,
      manager.visualState.isEffectEnabled,
      manager.performanceConfig.maxStars,
      manager.performanceConfig.maxStreaks,
    )
    manager.lastRenderData = getRenderDataForPerformance(renderData, manager.performanceConfig)
  }
}
