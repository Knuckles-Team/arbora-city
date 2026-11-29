// GAME-DEPLOY-AUTOMATION-R006 — Deploy status tracking
// GAME-DEPLOY-AUTOMATION-R009 — Deploy health check

export type DeployStep = 'building' | 'pushing' | 'provisioning' | 'configuring' | 'verifying' | 'completed' | 'failed';

export interface DeployLog {
  timestamp: number;
  level: 'info' | 'warn' | 'error';
  message: string;
}

export interface DeployStatus {
  deployId: string;
  config: DeployConfigRef;
  currentStep: DeployStep;
  stepsCompleted: number;
  totalSteps: number;
  status: 'in-progress' | 'completed' | 'failed' | 'degraded';
  startedAt: number;
  completedAt: number;
  logs: DeployLog[];
}

export interface DeployConfigRef {
  name: string;
  maxPlayers: number;
  gameMode: string;
  region: string;
}

export interface DeployResult {
  success: boolean;
  deployId?: string;
  error?: string;
  healthResult?: HealthResult;
}

export interface HealthResult {
  healthy: boolean;
  reason?: string;
}

export interface DeployConfig {
  name: string;
  maxPlayers: number;
  gameMode: string;
  mapName: string;
  tickRate: number;
  region: string;
  password: string;
  passworded: boolean;
  difficulty: string;
}

/** Tracks deploy status */
export class DeployStatusTracker {
  private statuses = new Map<string, DeployStatus>();

  getStatus(deployId: string): DeployStatus | undefined {
    return this.statuses.get(deployId);
  }

  addStatus(status: DeployStatus): void {
    this.statuses.set(status.deployId, status);
  }

  removeStatus(deployId: string): void {
    this.statuses.delete(deployId);
  }

  list(): DeployStatus[] {
    return Array.from(this.statuses.values());
  }

  get activeCount(): number {
    return this.statuses.size;
  }
}
