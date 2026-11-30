// <GAME-UI-SETTINGS-VIDEO-R001>
// <GAME-UI-SETTINGS-VIDEO-R002>
// <GAME-UI-SETTINGS-VIDEO-R003>
// <GAME-UI-SETTINGS-VIDEO-R004>
// <GAME-UI-SETTINGS-VIDEO-R005>
// Graphics quality preset module

import { createElement, createHeading, createButton } from '../../dom.ts';

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';

export interface QualityPreset {
  id: GraphicsQuality;
  label: string;
  description: string;
  settings: GraphicsSettings;
}

export interface GraphicsSettings {
  shadowQuality: 'off' | 'low' | 'medium' | 'high';
  textureQuality: 'low' | 'medium' | 'high' | 'ultra';
  effectsQuality: 'low' | 'medium' | 'high' | 'ultra';
  antiAliasing: 'off' | 'msaa2x' | 'msaa4x' | 'fxaa';
  postProcessing: boolean;
  shadows: boolean;
  reflections: boolean;
  lodDistance: number; // 0-100
}

export interface QualityState {
  current: GraphicsQuality;
  preset: QualityPreset;
  onQualityChange: ((quality: GraphicsQuality) => void) | undefined;
}

export const QUALITY_PRESETS: Record<GraphicsQuality, QualityPreset> = {
  low: {
    id: 'low',
    label: 'Low',
    description: 'Minimum settings for maximum performance',
    settings: {
      shadowQuality: 'off',
      textureQuality: 'low',
      effectsQuality: 'low',
      antiAliasing: 'off',
      postProcessing: false,
      shadows: false,
      reflections: false,
      lodDistance: 30,
    },
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    description: 'Balanced quality and performance',
    settings: {
      shadowQuality: 'medium',
      textureQuality: 'medium',
      effectsQuality: 'medium',
      antiAliasing: 'fxaa',
      postProcessing: true,
      shadows: true,
      reflections: false,
      lodDistance: 60,
    },
  },
  high: {
    id: 'high',
    label: 'High',
    description: 'High quality with good performance',
    settings: {
      shadowQuality: 'high',
      textureQuality: 'high',
      effectsQuality: 'high',
      antiAliasing: 'msaa2x',
      postProcessing: true,
      shadows: true,
      reflections: true,
      lodDistance: 80,
    },
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra',
    description: 'Maximum quality settings',
    settings: {
      shadowQuality: 'high',
      textureQuality: 'ultra',
      effectsQuality: 'ultra',
      antiAliasing: 'msaa4x',
      postProcessing: true,
      shadows: true,
      reflections: true,
      lodDistance: 100,
    },
  },
};

/**
 * Creates a graphics quality selector.
 */
export function createQualitySelector(initial: GraphicsQuality = 'medium'): QualityState {
  let current = initial;

  return {
    get current(): GraphicsQuality { return current; },
    get preset(): QualityPreset { return QUALITY_PRESETS[current]; },
    get onQualityChange(): ((q: GraphicsQuality) => void) | undefined { return undefined; },
  };
}
