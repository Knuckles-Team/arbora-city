// <GAME-UI-VICTORY-R001>
// <GAME-UI-VICTORY-R002>
// <GAME-UI-VICTORY-R003>
// <GAME-UI-VICTORY-R004>
// <GAME-UI-VICTORY-R005>
// Player statistics display module

import { createElement, createHeading, createText } from '../dom.ts';

export interface PlayerStats {
  kills: number;
  deaths: number;
  assists: number;
  headshots: number;
  damageDealt: number;
  objectivePoints: number;
  accuracy: number; // percentage
}

export interface PlayerStatsState {
  container: HTMLElement;
  render: (stats: PlayerStats) => void;
}

/**
 * Renders player statistics as a stat bar display.
 */
export function createPlayerStats(): PlayerStatsState {
  const container = createElement('div', ['victory-stats']);
  container.style.display = 'grid';
  container.style.gridTemplateColumns = 'repeat(2, 1fr)';
  container.style.gap = '8px';
  container.style.padding = '16px';
  container.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
  container.style.borderRadius = '8px';
  container.style.minWidth = '300px';

  return {
    container,
    render: (stats: PlayerStats) => {
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }

      const statEntries: { label: string; value: string; color?: string }[] = [
        { label: 'Kills', value: String(stats.kills), color: '#ef4444' },
        { label: 'Deaths', value: String(stats.deaths), color: '#6b7280' },
        { label: 'Assists', value: String(stats.assists), color: '#3b82f6' },
        { label: 'Headshots', value: String(stats.headshots), color: '#f59e0b' },
        { label: 'Damage', value: String(stats.damageDealt), color: '#f97316' },
        { label: 'Accuracy', value: `${stats.accuracy}%`, color: '#22c55e' },
        { label: 'Objectives', value: String(stats.objectivePoints), color: '#a855f7' },
      ];

      for (const stat of statEntries) {
        const statEl = createElement('div', ['victory-stat']);
        statEl.style.display = 'flex';
        statEl.style.justifyContent = 'space-between';
        statEl.style.padding = '4px 8px';

        const labelEl = createText(stat.label, ['victory-stat-label']);
        labelEl.style.color = '#9ca3af';
        labelEl.style.fontSize = '13px';

        const valueEl = createText(stat.value, ['victory-stat-value']);
        valueEl.style.color = stat.color ?? '#ffffff';
        valueEl.style.fontSize = '13px';
        valueEl.style.fontWeight = 'bold';

        statEl.appendChild(labelEl);
        statEl.appendChild(valueEl);
        container.appendChild(statEl);
      }
    },
  };
}
