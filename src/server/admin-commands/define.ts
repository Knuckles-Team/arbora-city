// GAME-SERVER-ADMIN-CMDS-R001 — Command definition registry

export interface AdminCommand {
  /** Unique command identifier */
  readonly name: string;
  /** Human-readable description */
  readonly description: string;
  /** Required admin permission level (0-3, where 3 is owner) */
  readonly minPermission: 0 | 1 | 2 | 3;
  /** Command aliases */
  readonly aliases: readonly string[];
  /** Expected argument types */
  readonly args: string[];
  /** Whether the command requires the caller to be an admin */
  readonly requireAdmin: boolean;
  /** Server context: any, or specific mode */
  readonly context: 'any' | 'running' | 'idle';
}

/** Registry of all available admin commands */
export class CommandRegistry {
  private readonly commands = new Map<string, AdminCommand>();
  private readonly aliases = new Map<string, string>();

  /** Register a single command definition */
  register(cmd: AdminCommand): void {
    if (this.commands.has(cmd.name)) {
      throw new Error(`Command already registered: ${cmd.name}`);
    }
    this.commands.set(cmd.name, cmd);
    // Register all aliases
    for (const alias of cmd.aliases) {
      if (this.aliases.has(alias)) {
        throw new Error(`Duplicate alias: ${alias}`);
      }
      this.aliases.set(alias, cmd.name);
    }
  }

  /** Register multiple commands at once */
  registerMany(commands: AdminCommand[]): void {
    for (const cmd of commands) {
      this.register(cmd);
    }
  }

  /** Resolve an alias or command name to its canonical name */
  resolve(name: string): string {
    if (this.commands.has(name)) return name;
    const canonical = this.aliases.get(name);
    if (canonical) return canonical;
    throw new Error(`Unknown command: ${name}`);
  }

  /** Get a registered command by its canonical name */
  get(name: string): AdminCommand {
    const resolved = this.resolve(name);
    return this.commands.get(resolved)!;
  }

  /** Check if a command exists */
  has(name: string): boolean {
    const resolved = this.resolve(name);
    return this.commands.has(resolved);
  }

  /** Return all registered commands */
  getAll(): AdminCommand[] {
    return Array.from(this.commands.values());
  }

  /** Return commands available at a given permission level */
  filterByPermission(minLevel: 0 | 1 | 2 | 3): AdminCommand[] {
    return this.getAll().filter((cmd) => cmd.minPermission <= minLevel);
  }

  /** Get a command by alias */
  getByAlias(alias: string): AdminCommand | undefined {
    const canonical = this.aliases.get(alias);
    if (!canonical) return undefined;
    return this.commands.get(canonical);
  }

  /** Count of registered commands */
  get size(): number {
    return this.commands.size;
  }
}

// Built-in admin commands for the game
export const DEFAULT_ADMIN_COMMANDS: AdminCommand[] = [
  {
    name: 'kick',
    description: 'Kick a player from the server',
    minPermission: 1,
    aliases: ['kc'],
    args: ['playerId', 'reason?'],
    requireAdmin: true,
    context: 'running',
  },
  {
    name: 'ban',
    description: 'Ban a player from the server',
    minPermission: 1,
    aliases: ['bn'],
    args: ['playerId', 'duration?', 'reason?'],
    requireAdmin: true,
    context: 'running',
  },
  {
    name: 'unban',
    description: 'Remove a player ban',
    minPermission: 2,
    aliases: ['ubn'],
    args: ['playerId'],
    requireAdmin: true,
    context: 'running',
  },
  {
    name: 'restart',
    description: 'Restart the server gracefully',
    minPermission: 2,
    aliases: ['rs'],
    args: ['countdown?'],
    requireAdmin: true,
    context: 'running',
  },
  {
    name: 'god',
    description: 'Toggle god mode on a player',
    minPermission: 2,
    aliases: ['gm'],
    args: ['playerId'],
    requireAdmin: true,
    context: 'running',
  },
  {
    name: 'time',
    description: 'Set the game time',
    minPermission: 1,
    aliases: [],
    args: ['hour'],
    requireAdmin: true,
    context: 'running',
  },
  {
    name: 'weather',
    description: 'Set the weather',
    minPermission: 1,
    aliases: ['w'],
    args: ['condition'],
    requireAdmin: true,
    context: 'running',
  },
  {
    name: 'setmode',
    description: 'Change the game mode',
    minPermission: 3,
    aliases: ['sm'],
    args: ['modeName'],
    requireAdmin: true,
    context: 'any',
  },
  {
    name: 'list',
    description: 'List all players on the server',
    minPermission: 1,
    aliases: ['pl', 'players'],
    args: [],
    requireAdmin: true,
    context: 'running',
  },
  {
    name: 'teleport',
    description: 'Teleport a player to coordinates',
    minPermission: 2,
    aliases: ['tp'],
    args: ['playerId', 'x', 'y', 'z'],
    requireAdmin: true,
    context: 'running',
  },
];
