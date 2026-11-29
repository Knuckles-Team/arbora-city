// GAME-DEPLOY-CLOUD-R001 — Connect to a cloud provider

export type CloudProvider = 'aws' | 'gcp' | 'azure' | 'digitalocean';

export interface CloudProviderConfig {
  provider: CloudProvider;
  accessToken: string;
  accountId?: string;
}

export interface CloudConnection {
  provider: CloudProvider;
  connected: boolean;
  connectedAt: number;
  accountName?: string;
}

/** Connects to a cloud provider */
export class CloudConnector {
  private connections = new Map<CloudProvider, CloudConnection>();

  connect(config: CloudProviderConfig): CloudConnection {
    const conn: CloudConnection = {
      provider: config.provider,
      connected: true,
      connectedAt: Date.now(),
      accountName: config.provider,
    };
    this.connections.set(config.provider, conn);
    return conn;
  }

  disconnect(provider: CloudProvider): { success: boolean } {
    this.connections.delete(provider);
    return { success: true };
  }

  isConnected(provider: CloudProvider): boolean {
    return this.connections.has(provider);
  }

  getConnection(provider: CloudProvider): CloudConnection | undefined {
    return this.connections.get(provider);
  }
}
