// GAME-ENVIRONMENT-SKY-R001 — Skybox management

import { type SkyboxTexture } from '../types';

/**
 * Sky state for time-based skybox selection.
 */
export interface SkyState {
  /** Current skybox texture set. */
  skybox: string;
  /** Whether the skybox is currently loaded. */
  loaded: boolean;
  /** Time-of-day phase: 'dawn', 'day', 'dusk', 'night'. */
  timePhase: string;
}

/**
 * Skybox controller.
 */
export class SkyboxController {
  private state: SkyState;
  private predefinedSkyboxes: Map<string, SkyboxTexture> = new Map();

  constructor() {
    this.state = { skybox: 'day', loaded: true, timePhase: 'day' };
    this.registerDefaultSkyboxes();
  }

  private registerDefaultSkyboxes(): void {
    this.predefinedSkyboxes.set('day', {
      positiveX: 'sky_day_px', negativeX: 'sky_day_nx',
      positiveY: 'sky_day_py', negativeY: 'sky_day_ny',
      positiveZ: 'sky_day_pz', negativeZ: 'sky_day_nz',
    });
    this.predefinedSkyboxes.set('night', {
      positiveX: 'sky_night_px', negativeX: 'sky_night_nx',
      positiveY: 'sky_night_py', negativeY: 'sky_night_ny',
      positiveZ: 'sky_night_pz', negativeZ: 'sky_night_nz',
    });
  }

  /** Set the skybox based on time of day. */
  setTimeSkybox(timePhase: 'dawn' | 'day' | 'dusk' | 'night'): void {
    this.state.timePhase = timePhase;

    switch (timePhase) {
      case 'day': this.state.skybox = 'day'; break;
      case 'night': this.state.skybox = 'night'; break;
      case 'dawn':
      case 'dusk': this.state.skybox = timePhase; break;
    }
    this.state.loaded = true;
  }

  /** Set a custom skybox. */
  setSkybox(skybox: string, textures: SkyboxTexture): void {
    this.predefinedSkyboxes.set(skybox, textures);
    this.state.skybox = skybox;
    this.state.loaded = true;
  }

  /** Get the current skybox. */
  getSkybox(): string {
    return this.state.skybox;
  }

  /** Get the current time phase. */
  getTimePhase(): string {
    return this.state.timePhase;
  }

  /** Get textures for the current skybox. */
  getCurrentTextures(): SkyboxTexture | undefined {
    return this.predefinedSkyboxes.get(this.state.skybox);
  }

  /** Get the sky state. */
  getState(): SkyState {
    return { ...this.state };
  }
}

let controller: SkyboxController | null = null;

/** Get or create the singleton skybox controller. */
export function getSkyboxController(): SkyboxController {
  if (!controller) {
    controller = new SkyboxController();
  }
  return controller;
}
