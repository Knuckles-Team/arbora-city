// CITY-COMBAT-R006.1

/**
 * Gets the killfeed icon for a kill type.
 */
export function getKillfeedIcon(killType: string): string {
  const icons: Record<string, string> = {
    default: 'gun',
    headshot: 'skull',
    melee: 'knife',
    explosion: 'bomb',
    arrow: 'arrow',
  };
  return icons[killType] ?? icons.default;
}
