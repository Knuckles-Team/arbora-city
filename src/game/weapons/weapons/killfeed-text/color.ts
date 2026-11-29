// GAME-WEAPONS-KILLFEED-TEXT-R003

/**
 * Gets the killfeed color for a kill type.
 */
export function getKillfeedColor(killType: string): string {
  const colors: Record<string, string> = {
    normal: '#FFFFFF',
    headshot: '#FF0000',
    melee: '#FF8000',
    explosion: '#FFFF00',
    arrow: '#00FF00',
    friendly: '#00FF00',
    enemy: '#FF0000',
    suicide: '#FF8000',
    misc: '#808080',
  };
  return colors[killType] ?? '#FFFFFF';
}
