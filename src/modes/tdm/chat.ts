// GAME-MODES-TDM-R006 — Team-only chat in TDM mode

import { getTDMMatchState } from './start.ts';

export interface TeamMessage {
  playerId: string;
  playerName: string;
  team: 'red' | 'blue';
  message: string;
  timestamp: number;
}

interface TeamChatLog {
  messages: TeamMessage[];
  maxSize: number;
}

let chatLog: TeamChatLog = { messages: [], maxSize: 50 };

/**
 * Send a team-only message in TDM mode.
 * GAME-MODES-TDM-R006
 */
export function sendTeamMessage(playerId: string, message: string): TeamMessage | null {
  const state = getTDMMatchState();
  if (!state || state.status !== 'active') return null;

  const player = state.redTeam.get(playerId) ?? state.blueTeam.get(playerId);
  if (!player) return null;

  const msg: TeamMessage = {
    playerId,
    playerName: player.playerName,
    team: player.team,
    message,
    timestamp: Date.now(),
  };

  chatLog.messages.push(msg);
  if (chatLog.messages.length > chatLog.maxSize) {
    chatLog.messages.shift();
  }

  return msg;
}

/**
 * Get all team messages visible to a specific player (their own team + global).
 */
export function getTeamMessages(playerId: string): TeamMessage[] {
  const state = getTDMMatchState();
  if (!state) return chatLog.messages;

  const player = state.redTeam.get(playerId) ?? state.blueTeam.get(playerId);
  if (!player) return chatLog.messages;

  // In TDM, team chat is visible to the team only
  return chatLog.messages.filter((m) => m.team === player.team);
}

/**
 * Get the raw message log (for debugging/testing).
 */
export function getRawMessageLog(): TeamMessage[] {
  return [...chatLog.messages];
}

/**
 * Clear the chat log.
 */
export function clearChatLog(): void {
  chatLog.messages = [];
}
