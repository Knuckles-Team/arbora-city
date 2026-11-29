// <GAME-JOIN-LOBBY-R006>-R006

import type { Lobby, LobbyFilter } from '../../types/join.js';
import { listLobbies } from './create.js';

/**
 * Browse all available lobbies.
 * @returns Array of all non-closed lobbies.
 */
export function browseLobbies(): Lobby[] {
  return listLobbies();
}

/**
 * Filter lobbies based on the given criteria.
 * @param filter - The filter criteria.
 * @returns Filtered list of lobbies.
 */
export function filterLobbies(filter: LobbyFilter): Lobby[] {
  return listLobbies().filter((lobby) => {
    if (filter.gameMode && lobby.gameMode !== filter.gameMode) {
      return false;
    }
    if (filter.minPlayers && lobby.currentPlayers < filter.minPlayers) {
      return false;
    }
    if (filter.maxPlayers && lobby.currentPlayers >= filter.maxPlayers) {
      return false;
    }
    if (filter.passwordRequired !== undefined) {
      if (filter.passwordRequired !== lobby.passwordRequired) {
        return false;
      }
    }
    return true;
  });
}
