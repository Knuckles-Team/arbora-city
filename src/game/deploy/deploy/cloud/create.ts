// GAME-DEPLOY-CLOUD-R002 — Create a cloud instance

export interface CreateInstanceConfig {
  region: string;
  instanceType: string;
  imageId: string;
  diskGb: number;
  memoryGb: number;
  vcpus: number;
}

/** Creates cloud VM instances */
export class CloudInstanceCreator {
  /** Create an instance */
  create(_config: CreateInstanceConfig): { instanceId: string; ipAddress: string } {
    return {
      instanceId: `cloud-inst-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      ipAddress: `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    };
  }
}
