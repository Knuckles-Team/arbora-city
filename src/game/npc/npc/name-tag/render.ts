// GAME-NPC-NAME-TAG-R001

/**
 * Name tag rendering for NPCs.
 * GAME-NPC-NAME-TAG-R001
 */

import type { NpcId, Vec3 } from '../base-types.js';

export interface NameTagRenderInfo {
  npcId: NpcId;
  text: string;
  position: Vec3;         // world position to render at
  color: string;          // hex color
  backgroundColor: string;
  fontSize: number;
  opacity: number;
  visible: boolean;
}

export interface NameTagStyle {
  fontFamily: string;
  defaultFontSize: number;
  defaultColor: string;
  defaultBgColor: string;
  padding: number;
  borderRadius: number;
  shadowOffset: number;
}

const defaultStyle: NameTagStyle = {
  fontFamily: 'sans-serif',
  defaultFontSize: 14,
  defaultColor: '#ffffff',
  defaultBgColor: '#00000080',
  padding: 4,
  borderRadius: 2,
  shadowOffset: 2,
};

const renderCache = new Map<NpcId, NameTagRenderInfo>();
let maxRenderDistance = 25;

export function getRenderCache(): Map<NpcId, NameTagRenderInfo> {
  return renderCache;
}

/**
 * Render a name tag above an NPC at a given position.
 * GAME-NPC-NAME-TAG-R001
 */
export function renderNameTag(
  npcId: NpcId,
  text: string,
  position: Vec3
): NameTagRenderInfo {
  const info: NameTagRenderInfo = {
    npcId,
    text,
    position: { ...position },
    color: defaultStyle.defaultColor,
    backgroundColor: defaultStyle.defaultBgColor,
    fontSize: defaultStyle.defaultFontSize,
    opacity: 1,
    visible: true,
  };
  renderCache.set(npcId, info);
  return info;
}

/**
 * Get cached name tag render info.
 * GAME-NPC-NAME-TAG-R001
 */
export function getNameTagInfo(npcId: NpcId): NameTagRenderInfo | undefined {
  return renderCache.get(npcId);
}

/**
 * Remove a name tag for an NPC.
 * GAME-NPC-NAME-TAG-R001
 */
export function removeNameTag(npcId: NpcId): boolean {
  return renderCache.delete(npcId);
}

/**
 * Clear all name tags.
 * GAME-NPC-NAME-TAG-R001
 */
export function clearAllNameTags(): void {
  renderCache.clear();
}

export function getNameTagStyle(): NameTagStyle {
  return { ...defaultStyle };
}

export function renderAll(activeNpcs: { id: NpcId; name: string; position: Vec3 }[]): NameTagRenderInfo[] {
  clearAllNameTags();
  const results: NameTagRenderInfo[] = [];
  for (const npc of activeNpcs) {
    results.push(renderNameTag(npc.id, npc.name, npc.position));
  }
  return results;
}

export function setMaxRenderDistance(distance: number): void {
  maxRenderDistance = distance;
  // stored for culling reference; actual distance checks use the cull module
}

/** The stored maximum render distance. */
export function getMaxRenderDistance(): number {
  return maxRenderDistance;
}
