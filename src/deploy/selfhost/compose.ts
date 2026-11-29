// GAME-DEPLOY-SELFHOST-R001 — Docker Compose generation

export interface ComposeConfig {
  /** Server name */
  name: string;
  /** Max players */
  maxPlayers: number;
  /** Game mode */
  gameMode: string;
  /** Map name */
  mapName: string;
  /** Server port */
  port: number;
  /** Environment variables */
  env: Record<string, string>;
  /** Volume mount path */
  volumePath: string;
}

/** Generates Docker Compose configuration for self-hosted servers */
export class DockerComposeGenerator {
  /** Generate compose YAML */
  generate(config: ComposeConfig): string {
    return `version: '3.8'
services:
  game-server:
    image: game-server:latest
    container_name: ${config.name}
    ports:
      - "${config.port}:7777/udp"
    environment:
${Object.entries(config.env).map(([k, v]) => `      ${k}: "${v}"`).join('\n')}
      MAX_PLAYERS: "${config.maxPlayers}"
      GAME_MODE: "${config.gameMode}"
      MAP_NAME: "${config.mapName}"
    volumes:
      - ${config.volumePath}:/data
    restart: unless-stopped`;
  }
}
