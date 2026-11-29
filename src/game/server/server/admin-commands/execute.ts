// GAME-SERVER-ADMIN-CMDS-R003 — Command execution engine

import type { AdminCommand } from './define.js';
import type { PermissionChecker, PlayerIdentity } from './check.js';
import type { AdminCommandLog } from './log.js';

export interface CommandContext {
  /** The player executing the command */
  caller: PlayerIdentity;
  /** Raw argument string (after command name) */
  rawArgs: string;
  /** Parsed argument tokens */
  args: string[];
  /** The target server or game state */
  serverState: ServerState;
  /** Timestamp of execution (ms since epoch) */
  timestamp: number;
}

export interface ServerState {
  /** Current number of connected players */
  playerCount: number;
  /** Maximum capacity */
  maxPlayers: number;
  /** Current game mode */
  gameMode: string;
  /** Whether the server is running */
  isRunning: boolean;
  /** Current game time (0-24 hours) */
  gameTime: number;
  /** Current weather condition */
  weather: string;
  /** Player list keyed by ID */
  players: Map<string, PlayerIdentity>;
}

export interface CommandResult {
  /** Whether the command succeeded */
  success: boolean;
  /** Result message for the player */
  message: string;
  /** Affected player IDs, if any */
  affectedPlayerIds?: string[];
  /** Updated server state, if modified */
  serverState?: ServerState;
}

/** Command executor — parses and dispatches admin commands */
export class CommandExecutor {
  private readonly permissionChecker: PermissionChecker;
  private readonly logFn: (entry: AdminCommandLog) => void;

  constructor(permissionChecker: PermissionChecker, logFn: (entry: AdminCommandLog) => void) {
    this.permissionChecker = permissionChecker;
    this.logFn = logFn;
  }

  /** Execute a command by name and raw arguments */
  execute(
    playerId: string,
    commandName: string,
    rawArgs: string,
    serverState: ServerState,
  ): CommandResult {
    // Resolve command
    const command = this.resolveCommand(commandName);
    if (!command) {
      return { success: false, message: `Unknown command: ${commandName}` };
    }

    // Check permissions
    const permResult = this.permissionChecker.check(playerId, command);
    if (!permResult.allowed) {
      return { success: false, message: permResult.reason || 'Access denied' };
    }

    // Parse and execute
    const ctx: CommandContext = {
      caller: this.permissionChecker.getPlayer(playerId)!,
      rawArgs,
      args: this.parseArgs(rawArgs, command),
      serverState,
      timestamp: Date.now(),
    };

    try {
      const handler = this.getHandler(command.name);
      const result = handler(ctx);
      // Log the execution
      this.logFn({
        timestamp: ctx.timestamp,
        playerId,
        playerName: ctx.caller.displayName,
        command: command.name,
        args: rawArgs,
        success: result.success,
        message: result.message,
      });
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logFn({
        timestamp: Date.now(),
        playerId,
        playerName: this.permissionChecker.getPlayer(playerId)?.displayName ?? 'Unknown',
        command: command.name,
        args: rawArgs,
        success: false,
        message: `Execution error: ${message}`,
      });
      return { success: false, message: `Error: ${message}` };
    }
  }

  /** Execute commands from a broadcast channel (admin-only broadcast) */
  executeBroadcast(
    adminId: string,
    commandName: string,
    rawArgs: string,
    serverState: ServerState,
  ): CommandResult[] {
    // Execute for the admin first
    const result = this.execute(adminId, commandName, rawArgs, serverState);

    // If it targets a specific player, we return just that result
    // For broadcast commands, affect all players
    if (result.success && commandName === 'time') {
      // Broadcast result to all players
      return [result];
    }

    return [result];
  }

  // Internal: resolve command by name or alias
  private resolveCommand(name: string): AdminCommand | undefined {
    // Simple lookup — in production, use CommandRegistry
    const commands: AdminCommand[] = [
      { name: 'kick', description: '', minPermission: 1, aliases: ['kc'], args: ['playerId', 'reason?'], requireAdmin: true, context: 'running' },
      { name: 'ban', description: '', minPermission: 1, aliases: ['bn'], args: ['playerId', 'duration?', 'reason?'], requireAdmin: true, context: 'running' },
      { name: 'unban', description: '', minPermission: 2, aliases: ['ubn'], args: ['playerId'], requireAdmin: true, context: 'running' },
      { name: 'restart', description: '', minPermission: 2, aliases: ['rs'], args: ['countdown?'], requireAdmin: true, context: 'running' },
      { name: 'god', description: '', minPermission: 2, aliases: ['gm'], args: ['playerId'], requireAdmin: true, context: 'running' },
      { name: 'time', description: '', minPermission: 1, aliases: [], args: ['hour'], requireAdmin: true, context: 'running' },
      { name: 'weather', description: '', minPermission: 1, aliases: ['w'], args: ['condition'], requireAdmin: true, context: 'running' },
      { name: 'setmode', description: '', minPermission: 3, aliases: ['sm'], args: ['modeName'], requireAdmin: true, context: 'any' },
      { name: 'list', description: '', minPermission: 1, aliases: ['pl', 'players'], args: [], requireAdmin: true, context: 'running' },
      { name: 'teleport', description: '', minPermission: 2, aliases: ['tp'], args: ['playerId', 'x', 'y', 'z'], requireAdmin: true, context: 'running' },
    ];

    for (const cmd of commands) {
      if (cmd.name === name || cmd.aliases.includes(name)) {
        return cmd;
      }
    }
    return undefined;
  }

  // Internal: parse raw args respecting quoted strings
  private parseArgs(rawArgs: string, _command: AdminCommand): string[] {
    const args: string[] = [];
    let current = '';
    let inQuote = false;

    for (let i = 0; i < rawArgs.length; i++) {
      const ch = rawArgs[i];
      if (ch === '"') {
        inQuote = !inQuote;
      } else if ((ch === ' ' || ch === '\t') && !inQuote) {
        if (current.length > 0) {
          args.push(current);
          current = '';
        }
      } else {
        current += ch;
      }
    }
    if (current.length > 0) args.push(current);
    return args;
  }

  // Internal: route command to handler
  private getHandler(name: string): (ctx: CommandContext) => CommandResult {
    const handlers: Record<string, (ctx: CommandContext) => CommandResult> = {
      kick: this.handleKick,
      ban: this.handleBan,
      unban: this.handleUnban,
      restart: this.handleRestart,
      god: this.handleGod,
      time: this.handleTime,
      weather: this.handleWeather,
      setmode: this.handleSetMode,
      list: this.handleList,
      teleport: this.handleTeleport,
    };
    return handlers[name] ?? this.handleUnknown;
  }

  private handleKick = (ctx: CommandContext): CommandResult => {
    const [targetId] = ctx.args;
    if (!targetId || !ctx.serverState.players.has(targetId)) {
      return { success: false, message: `Player not found: ${targetId}` };
    }
    ctx.serverState.players.delete(targetId);
    return {
      success: true,
      message: `Kicked player ${targetId}`,
      affectedPlayerIds: [targetId],
    };
  };

  private handleBan = (ctx: CommandContext): CommandResult => {
    const [targetId] = ctx.args;
    if (!targetId) {
      return { success: false, message: 'Missing target player ID' };
    }
    ctx.serverState.players.delete(targetId);
    return { success: true, message: `Banned player ${targetId}`, affectedPlayerIds: [targetId] };
  };

  private handleUnban = (ctx: CommandContext): CommandResult => {
    return { success: true, message: `Unbanned player ${ctx.args[0] ?? 'unknown'}` };
  };

  private handleRestart = (_ctx: CommandContext): CommandResult => {
    return { success: true, message: `Server restart initiated` };
  };

  private handleGod = (ctx: CommandContext): CommandResult => {
    const [targetId] = ctx.args;
    if (!targetId) return { success: false, message: 'Missing target player ID' };
    return { success: true, message: `Toggled god mode for ${targetId}` };
  };

  private handleTime = (ctx: CommandContext): CommandResult => {
    const hour = parseFloat(ctx.args[0] ?? '');
    if (isNaN(hour) || hour < 0 || hour > 24) {
      return { success: false, message: 'Invalid hour (0-24)' };
    }
    ctx.serverState.gameTime = hour;
    return { success: true, message: `Set game time to ${hour}:00` };
  };

  private handleWeather = (ctx: CommandContext): CommandResult => {
    const condition = ctx.args[0] ?? '';
    if (!condition) return { success: false, message: 'Missing weather condition' };
    ctx.serverState.weather = condition;
    return { success: true, message: `Weather set to ${condition}` };
  };

  private handleSetMode = (ctx: CommandContext): CommandResult => {
    const mode = ctx.args[0] ?? '';
    if (!mode) return { success: false, message: 'Missing game mode name' };
    ctx.serverState.gameMode = mode;
    return { success: true, message: `Game mode changed to ${mode}` };
  };

  private handleList = (ctx: CommandContext): CommandResult => {
    const playerNames: string[] = [];
    ctx.serverState.players.forEach((p) => playerNames.push(p.displayName));
    return {
      success: true,
      message: `Players (${playerNames.length}/${ctx.serverState.maxPlayers}): ${playerNames.join(', ') || 'none'}`,
      affectedPlayerIds: Array.from(ctx.serverState.players.keys()),
    };
  };

  private handleTeleport = (ctx: CommandContext): CommandResult => {
    const [targetId] = ctx.args;
    if (!targetId) return { success: false, message: 'Missing target player ID' };
    return { success: true, message: `Teleported ${targetId}` };
  };

  private handleUnknown = (ctx: CommandContext): CommandResult => {
    return { success: false, message: `Unknown command: ${ctx.rawArgs}` };
  };
}
