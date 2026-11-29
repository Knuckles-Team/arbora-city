// GAME-SERVER-ADMIN-CMDS-R002 — Admin permission checks

import type { AdminCommand } from './define.js';

/** Permission levels available to players */
export const PermissionLevel = {
  /** Regular player with no admin access */
  Player: 0,
  /** Moderator — basic admin commands */
  Moderator: 1,
  /** Admin — full admin commands except owner-only */
  Admin: 2,
  /** Owner — everything, including game-mode changes */
  Owner: 3,
} as const;
export type PermissionLevel = (typeof PermissionLevel)[keyof typeof PermissionLevel];

export interface PlayerIdentity {
  /** Unique player identifier */
  playerId: string;
  /** Player display name */
  displayName: string;
  /** Current permission level */
  permissionLevel: PermissionLevel;
}

export interface PermissionCheckResult {
  /** Whether the permission check passed */
  allowed: boolean;
  /** The command name, if one was validated */
  command?: string;
  /** Reason for denial, if any */
  reason?: string;
}

/** Permission checker that validates player access against commands */
export class PermissionChecker {
  private readonly playerRoles = new Map<string, PlayerIdentity>();

  /** Register a player's role/identity */
  register(player: PlayerIdentity): void {
    this.playerRoles.set(player.playerId, player);
  }

  /** Remove a player's role */
  remove(playerId: string): boolean {
    return this.playerRoles.delete(playerId);
  }

  /** Look up a player's identity */
  getPlayer(playerId: string): PlayerIdentity | undefined {
    return this.playerRoles.get(playerId);
  }

  /** Check if a player can execute a specific command */
  check(playerId: string, command: AdminCommand): PermissionCheckResult {
    const player = this.playerRoles.get(playerId);

    if (!player) {
      return { allowed: false, command: command.name, reason: 'Unknown player' };
    }

    if (!command.requireAdmin) {
      return { allowed: true, command: command.name };
    }

    if (player.permissionLevel < command.minPermission) {
      return {
        allowed: false,
        command: command.name,
        reason: `Requires permission level ${command.minPermission}, you have ${player.permissionLevel}`,
      };
    }

    return { allowed: true, command: command.name };
  }

  /** Bulk-check permissions for a batch of player-command pairs */
  checkMany(
    checks: Array<{ playerId: string; command: AdminCommand }>,
  ): Map<string, PermissionCheckResult> {
    const results = new Map<string, PermissionCheckResult>();
    for (const { playerId, command } of checks) {
      results.set(`${playerId}:${command.name}`, this.check(playerId, command));
    }
    return results;
  }

  /** Check if a player is an admin (any level above Player) */
  isAdmin(playerId: string): boolean {
    const player = this.playerRoles.get(playerId);
    return !!player && player.permissionLevel > PermissionLevel.Player;
  }

  /** Check if a player is the server owner */
  isOwner(playerId: string): boolean {
    const player = this.playerRoles.get(playerId);
    return !!player && player.permissionLevel >= PermissionLevel.Owner;
  }

  /** All registered players */
  getAllPlayers(): PlayerIdentity[] {
    return Array.from(this.playerRoles.values());
  }
}
