// GAME-SERVER-MANAGEMENT-R003 — Admin command execution

export type CommandOutput = { success: boolean; message: string; affected?: string[] };

export interface ExecutableCommand {
  /** Command name */
  name: string;
  /** Description */
  description: string;
  /** Required minimum role */
  minRole: 'moderator' | 'admin' | 'owner';
  /** Handler function */
  execute: (args: string[]) => Promise<CommandOutput>;
}

/** Dispatches admin commands to their handlers */
export class CommandDispatcher {
  private readonly commands = new Map<string, ExecutableCommand>();

  /** Register a command */
  register(cmd: ExecutableCommand): void {
    this.commands.set(cmd.name, cmd);
  }

  /** Register multiple commands */
  registerMany(cmds: ExecutableCommand[]): void {
    for (const cmd of cmds) this.register(cmd);
  }

  /** Check if a command exists */
  has(name: string): boolean {
    return this.commands.has(name);
  }

  /** List all commands */
  list(): ExecutableCommand[] {
    return Array.from(this.commands.values());
  }

  /** Execute a command (async — supports I/O) */
  async execute(name: string, role: string, args: string[]): Promise<CommandOutput> {
    const cmd = this.commands.get(name);
    if (!cmd) {
      return { success: false, message: `Unknown command: ${name}` };
    }
    const roleOrder: Array<'moderator' | 'admin' | 'owner'> = ['moderator', 'admin', 'owner'];
    const requiredIdx = roleOrder.indexOf(cmd.minRole);
    const actualIdx = roleOrder.indexOf(role as 'moderator' | 'admin' | 'owner');
    if (actualIdx < requiredIdx) {
      return { success: false, message: `Insufficient permissions. Required: ${cmd.minRole}` };
    }
    return cmd.execute(args);
  }

  /** Get command description for help */
  help(name: string): { name: string; description: string; minRole: string } | undefined {
    const cmd = this.commands.get(name);
    if (!cmd) return undefined;
    return { name: cmd.name, description: cmd.description, minRole: cmd.minRole };
  }
}
