// CITY-NPC-R003.5
// Fog of war for AI: apply fog of war to AI perception

export interface FogOfWarArea {
  id: string;
  position: { x: number; z: number };
  radius: number;
  discovered: boolean;
  visible: boolean;
}

export interface FogOfWarState {
  areas: FogOfWarArea[];
  aiVisibleAreas: Set<string>;
  lastUpdate: number;
}

export function applyFogOfWar(
  aiPosition: { x: number; z: number },
  areas: FogOfWarArea[],
  perceptionRange: number,
): FogOfWarState {
  const aiVisible = new Set<string>();
  for (const area of areas) {
    const dist = Math.sqrt(
      (aiPosition.x - area.position.x) * (aiPosition.x - area.position.x) + (aiPosition.z - area.position.z) * (aiPosition.z - area.position.z),
    );
    const visible = dist <= area.radius + perceptionRange;
    if (visible) {
      aiVisible.add(area.id);
      area.visible = true;
    } else {
      area.visible = false;
    }
    if (dist <= perceptionRange) {
      area.discovered = true;
    }
  }
  return { areas, aiVisibleAreas: aiVisible, lastUpdate: Date.now() };
}

export function getDiscoveredAreas(state: FogOfWarState): FogOfWarArea[] {
  return state.areas.filter((a) => a.discovered);
}

export function getVisibleAreas(state: FogOfWarState): FogOfWarArea[] {
  return state.areas.filter((a) => a.visible && a.discovered);
}
