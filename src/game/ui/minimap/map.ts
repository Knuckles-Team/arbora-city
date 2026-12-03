// <CITY-HUD-R015.1>
// Minimap canvas — top-down view of the tile map within a radius of the player

import { createElement } from '../dom.js';

export interface MinimapConfig {
  /** Canvas width in pixels. */
  width: number;
  /** Canvas height in pixels. */
  height: number;
  /** Tile map radius around the player to show. */
  radius: number;
}

export interface TileData {
  x: number;
  y: number;
  color: string;
}

export interface MinimapState {
  render: () => HTMLElement;
  drawTiles: (tiles: TileData[]) => void;
  setPlayerPosition: (x: number, y: number) => void;
  canvas: HTMLCanvasElement;
}

const DEFAULT_CONFIG: MinimapConfig = {
  width: 150,
  height: 150,
  radius: 10,
};

export function createMinimap(config: Partial<MinimapConfig> = {}): MinimapState {
  const cfg: MinimapConfig = { ...DEFAULT_CONFIG, ...config };

  const canvas = createElement('canvas', ['minimap-canvas']) as HTMLCanvasElement;
  canvas.width = cfg.width;
  canvas.height = cfg.height;
  canvas.style.position = 'absolute';
  canvas.style.top = '10px';
  canvas.style.left = '10px';
  canvas.style.zIndex = '100';
  canvas.style.border = '2px solid rgba(255, 255, 255, 0.3)';

  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d')!;
  let playerX = 0;
  let playerY = 0;
  const tiles: TileData[] = [];

  function drawTiles(mapTiles: TileData[]): void {
    tiles.length = 0;
    tiles.push(...mapTiles);
    render();
  }

  function setPlayerPosition(x: number, y: number): void {
    playerX = x;
    playerY = y;
    render();
  }

  function render(): void {
    ctx.clearRect(0, 0, cfg.width, cfg.height);

    // Draw tiles
    const tileSize = Math.min(cfg.width, cfg.height) / (cfg.radius * 2 + 1);
    const offsetX = cfg.width / 2;
    const offsetY = cfg.height / 2;

    for (const tile of tiles) {
      const screenX = (tile.x - playerX + cfg.radius) * tileSize + offsetX;
      const screenY = (tile.y - playerY + cfg.radius) * tileSize + offsetY;
      if (screenX >= 0 && screenX < cfg.width && screenY >= 0 && screenY < cfg.height) {
        ctx.fillStyle = tile.color;
        ctx.fillRect(screenX, screenY, tileSize - 1, tileSize - 1);
      }
    }

    // Draw player as white dot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cfg.width / 2, cfg.height / 2, tileSize / 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Initial clear render
  render();

  return {
    render: () => canvas,
    drawTiles,
    setPlayerPosition,
    canvas,
  };
}
