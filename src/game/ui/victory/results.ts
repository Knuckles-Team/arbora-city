// <GAME-UI-VICTORY-R001>
// <GAME-UI-VICTORY-R002>
// <GAME-UI-VICTORY-R003>
// <GAME-UI-VICTORY-R004>
// <GAME-UI-VICTORY-R005>
// Match results display module

import { createElement, createHeading, createText } from '../dom.js';

export interface MatchResult {
  winner: string;
  score: number;
  timePlayed: number; // seconds
  mapName?: string;
}

export interface MatchResultsState {
  container: HTMLElement;
  render: (results: MatchResult) => void;
}

/**
 * Renders match results below the victory title.
 */
export function createMatchResults(): MatchResultsState {
  const container = createElement('div', ['victory-results']);
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.gap = '8px';
  container.style.marginBottom = '24px';
  container.style.minWidth = '300px';

  return {
    container,
    render: (results: MatchResult) => {
      // Clear previous
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }

      // Winner
      const winnerHeading = createHeading(3, results.winner);
      winnerHeading.style.color = '#ffd700';
      winnerHeading.style.margin = '0';
      container.appendChild(winnerHeading);

      // Score
      const scoreText = createText(`Score: ${results.score}`);
      scoreText.style.color = '#ffffff';
      scoreText.style.fontSize = '16px';
      container.appendChild(scoreText);

      // Time played
      const minutes = Math.floor(results.timePlayed / 60);
      const seconds = results.timePlayed % 60;
      const timeText = createText(`Time: ${minutes}:${seconds.toString().padStart(2, '0')}`);
      timeText.style.color = '#cccccc';
      timeText.style.fontSize = '14px';
      container.appendChild(timeText);

      // Map name
      if (results.mapName) {
        const mapText = createText(`Map: ${results.mapName}`);
        mapText.style.color = '#cccccc';
        mapText.style.fontSize = '14px';
        container.appendChild(mapText);
      }
    },
  };
}
