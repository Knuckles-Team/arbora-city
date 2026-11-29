// GAME-SERVER-MANAGEMENT-R010 — Role-based access control

export interface Permission {
  /** Permission name */
  name: string;
  /** Description */
  description: string;
}

export interface RoleDefinition {
  /** Role name */
  name: UserRole;
  /** Role description */
  description: string;
  /** List of permissions */
  permissions: string[];
  /** Whether this role can be assigned by others */
  assignable: boolean;
}

export type UserRole = 'owner' | 'admin' | 'moderator' | 'observer';

/** Manages roles and their permissions */
export class RoleManager {
  private readonly roles = new Map<UserRole, RoleDefinition>();
  private readonly playerRoles = new Map<string, UserRole>();

  constructor() {
    // Define built-in roles
    this.roles.set('observer', {
      name: 'observer',
      description: 'Read-only access to server info',
      permissions: ['view_servers', 'view_players', 'view_logs'],
      assignable: false,
    });
    this.roles.set('moderator', {
      name: 'moderator',
      description: 'Can manage players and basic server config',
      permissions: ['view_servers', 'view_players', 'view_logs', 'kick_players', 'mute_players', 'view_config'],
      assignable: true,
    });
    this.roles.set('admin', {
      name: 'admin',
      description: 'Full server management except ownership',
      permissions: ['view_servers', 'view_players', 'view_logs', 'kick_players', 'mute_players', 'view_config', 'change_config', 'restart_server', 'ban_players'],
      assignable: true,
    });
    this.roles.set('owner', {
      name: 'owner',
      description: 'Full access including game mode changes',
      permissions: ['view_servers', 'view_players', 'view_logs', 'kick_players', 'mute_players', 'view_config', 'change_config', 'restart_server', 'ban_players', 'change_game_mode', 'manage_roles', 'delete_server'],
      assignable: false,
    });
  }

  /** Assign a role to a player */
  assignRole(playerId: string, role: UserRole, assignedBy: string): { success: boolean; error?: string } {
    const roleDef = this.roles.get(role);
    if (!roleDef) return { success: false, error: 'Unknown role' };
    if (!roleDef.assignable && assignedBy !== roleDef.name) {
      return { success: false, error: `Cannot assign role ${role}` };
    }
    this.playerRoles.set(playerId, role);
    return { success: true };
  }

  /** Remove a player's role */
  removeRole(playerId: string): boolean {
    return this.playerRoles.delete(playerId);
  }

  /** Check if a player has a specific permission */
  hasPermission(playerId: string, permission: string): boolean {
    const role = this.playerRoles.get(playerId);
    if (!role) return false;
    const roleDef = this.roles.get(role);
    if (!roleDef) return false;
    return roleDef.permissions.includes(permission);
  }

  /** Get a player's role */
  getRole(playerId: string): UserRole | undefined {
    return this.playerRoles.get(playerId);
  }

  /** Get all players with a specific role */
  getPlayersByRole(role: UserRole): string[] {
    const players: string[] = [];
    for (const [id, r] of this.playerRoles) {
      if (r === role) players.push(id);
    }
    return players;
  }

  /** Get a role's definition */
  getRoleDefinition(role: UserRole): RoleDefinition | undefined {
    return this.roles.get(role);
  }

  /** Get all role definitions */
  getAllRoleDefinitions(): RoleDefinition[] {
    return Array.from(this.roles.values());
  }
}
