// GAME-NPC-EMOTIONS-R005

/**
 * Show emotion indicator for the NPC.
 * GAME-NPC-EMOTIONS-R005
 */

import type { NpcId, EmotionalState } from '../base-types.js';

export interface EmotionIndicator {
  npcId: NpcId;
  emotion: EmotionalState;
  visible: boolean;
  icon: string;
  color: string;
  positionOffset: { x: number; y: number; z: number };
}

const indicators = new Map<NpcId, EmotionIndicator>();

const emotionIcons: Record<EmotionalState, string> = {
  calm: '😊',
  alert: '⚠️',
  fear: '😨',
  anger: '😠',
  happiness: '😊',
  sadness: '😢',
  surprise: '😲',
};

const emotionColors: Record<EmotionalState, string> = {
  calm: '#4a90d9',
  alert: '#f5a623',
  fear: '#d32f2f',
  anger: '#d32f2f',
  happiness: '#7cb342',
  sadness: '#5c6bc0',
  surprise: '#f06292',
};

/**
 * Show an emotion indicator for the NPC.
 * GAME-NPC-EMOTIONS-R005
 */
export function showEmotionIndicator(
  npcId: NpcId,
  emotion: EmotionalState
): EmotionIndicator {
  const indicator: EmotionIndicator = {
    npcId,
    emotion,
    visible: true,
    icon: emotionIcons[emotion] || '😊',
    color: emotionColors[emotion] || '#ffffff',
    positionOffset: { x: 0, y: 0, z: 2.5 },
  };

  indicators.set(npcId, indicator);
  return indicator;
}

export function getIndicator(npcId: NpcId): EmotionIndicator | undefined {
  return indicators.get(npcId);
}

export function hideIndicator(npcId: NpcId): void {
  const indicator = indicators.get(npcId);
  if (indicator) {
    indicator.visible = false;
  }
}

export function clearIndicator(npcId: NpcId): void {
  indicators.delete(npcId);
}

export function clearAllIndicators(): void {
  indicators.clear();
}

export function updateIndicator(
  npcId: NpcId,
  emotion: EmotionalState
): EmotionIndicator {
  const existing = indicators.get(npcId);
  if (existing) {
    existing.emotion = emotion;
    existing.icon = emotionIcons[emotion] || '😊';
    existing.color = emotionColors[emotion] || '#ffffff';
    existing.visible = true;
    return existing;
  }
  return showEmotionIndicator(npcId, emotion);
}
