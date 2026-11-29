// GAME-DEPLOY-CLOUD-R007 — Cloud region selection

export interface CloudRegion {
  code: string;
  name: string;
  provider: string;
}

export interface RegionInfo {
  region: string;
  latency: number; // ms
  available: boolean;
}

/** Selects cloud deployment regions */
export class CloudRegionSelector {
  private regions: CloudRegion[] = [
    { code: 'us-east-1', name: 'US East (N. Virginia)', provider: 'aws' },
    { code: 'us-west-2', name: 'US West (Oregon)', provider: 'aws' },
    { code: 'eu-west-1', name: 'EU West (Ireland)', provider: 'aws' },
    { code: 'ap-southeast-1', name: 'Asia Pacific (Singapore)', provider: 'aws' },
  ];

  getRegions(): CloudRegion[] { return this.regions; }

  getBestRegion(availableRegions: string[]): CloudRegion | undefined {
    return this.regions.find((r) => availableRegions.includes(r.code)) ?? this.regions[0];
  }

  getRegionInfo(region: string): RegionInfo {
    return { region, latency: 45, available: true };
  }
}
