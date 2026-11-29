// <SPEC-GAME-NETWORKING-VOICE-R004>
// <SPEC-GAME-NETWORKING-VOICE-R005>

/**
 * Voice channels — manage groups of players who can hear each other.
 */
export interface VoiceChannel {
  /** Unique channel identifier. */
  id: string;
  /** Channel name. */
  name: string;
  /** Player IDs currently in the channel. */
  members: Set<number>;
  /** Maximum members. */
  maxMembers: number;
}

export class VoiceChannel {
  private channels: Map<string, VoiceChannel> = new Map();
  private playerChannels: Map<number, string> = new Map();

  /**
   * Create a new voice channel.
   */
  createChannel(id: string, name: string, maxMembers: number): VoiceChannel | null {
    if (this.channels.has(id)) return null;

    const channel: VoiceChannel = {
      id,
      name,
      members: new Set(),
      maxMembers,
    };

    this.channels.set(id, channel);
    return channel;
  }

  /**
   * Join a player to a voice channel.
   * Returns true if successful.
   */
  join(channelId: string, playerId: number): boolean {
    const channel = this.channels.get(channelId);
    if (!channel) return false;
    if (channel.members.size >= channel.maxMembers) return false;
    if (channel.members.has(playerId)) return true;

    channel.members.add(playerId);
    this.playerChannels.set(playerId, channelId);
    return true;
  }

  /**
   * Remove a player from a voice channel.
   */
  leave(channelId: string, playerId: number): boolean {
    const channel = this.channels.get(channelId);
    if (!channel) return false;

    channel.members.delete(playerId);
    this.playerChannels.delete(playerId);

    // Auto-remove empty channels
    if (channel.members.size === 0) {
      this.channels.delete(channelId);
    }

    return true;
  }

  /** Get the channel a player is in. */
  getPlayerChannel(playerId: number): string | undefined {
    return this.playerChannels.get(playerId);
  }

  /** Get all members of a channel. */
  getMembers(channelId: string): ReadonlySet<number> {
    const channel = this.channels.get(channelId);
    return channel ? new Set(channel.members) : new Set();
  }

  /** Get all channels. */
  getChannels(): ReadonlyArray<VoiceChannel> {
    return [...this.channels.values()];
  }
}
