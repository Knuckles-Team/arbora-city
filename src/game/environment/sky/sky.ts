// CITY-RENDER-R005.2 — Skybox based on time
// CITY-RENDER-R005.2 — Sky colors based on time of day
// CITY-RENDER-R005.2 — Sun position based on time
// CITY-RENDER-R005.2 — Stars at night
// CITY-RENDER-R004.2 — Clouds in the sky

import { dcos, dsin } from '../../../engine/arch/detmath'
/** Sky rendering data. */
export interface SkyData {
  /** Skybox color (top). */
  topColor: string;
  /** Skybox color (horizon). */
  horizonColor: string;
  /** Skybox color (bottom). */
  bottomColor: string;
  /** Sun position angle (0-360). */
  sunAngle: number;
  /** Sun position X. */
  sunX: number;
  /** Sun position Y. */
  sunY: number;
  /** Moon phase (0-1 illumination). */
  moonIllumination: number;
  /** Moon position angle. */
  moonAngle: number;
  /** Star opacity (0-1). */
  starOpacity: number;
  /** Cloud coverage (0-1). */
  cloudCoverage: number;
  /** Cloud position offset. */
  cloudOffset: number;
}

/** Sky manager. */
export class SkyManager {
  private starPositions: Star[] = [];
  private cloudData: CloudLayer[] = [];
  private nextCloudId = 0;

  constructor() {
    // Generate random star positions
    for (let i = 0; i < 200; i++) {
      this.starPositions.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 0.5 + Math.random() * 1.5,
        twinkleSpeed: 0.5 + Math.random() * 2,
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }

    // Generate cloud layers
    for (let i = 0; i < 3; i++) {
      this.cloudData.push({
        id: this.nextCloudId++,
        altitude: 10 + i * 15,
        coverage: 0.3 + Math.random() * 0.5,
        speed: 0.01 + Math.random() * 0.02,
        offset: Math.random() * 100,
      });
    }
  }

  /**
   * Set the skybox based on time of day.
   * Returns sky rendering data.
   */
  setSkybox(timeOfDay: number): SkyData {
    const data: SkyData = {
      topColor: '#1a1a3e',
      horizonColor: '#2d2d5e',
      bottomColor: '#0a0a1e',
      sunAngle: 0,
      sunX: 0,
      sunY: 0,
      moonIllumination: 0,
      moonAngle: 0,
      starOpacity: 1,
      cloudCoverage: 0,
      cloudOffset: 0,
    };

    // Time: 0=midnight, 0.25=6am, 0.5=noon, 0.75=6pm
    const sunrise = 0.25;
    const sunset = 0.75;

    if (timeOfDay >= sunrise && timeOfDay <= sunset) {
      // Daytime
      const dayProgress = (timeOfDay - sunrise) / (sunset - sunrise);
      data.topColor = lerpColor('#4a90d9', '#87CEEB', dayProgress);
      data.horizonColor = lerpColor('#FF8C00', '#D0E4F5', dayProgress);
      data.bottomColor = lerpColor('#2255aa', '#87CEEB', dayProgress);

      // Sun position
      const sunProgress = timeOfDay < 0.5
        ? (timeOfDay - sunrise) / (0.5 - sunrise)
        : (sunset - timeOfDay) / (sunset - 0.5);
      data.sunAngle = sunProgress * 180;
      data.sunX = 256 + dcos((data.sunAngle - 90) * Math.PI / 180) * 200;
      data.sunY = 128 - dsin((data.sunAngle - 90) * Math.PI / 180) * 100;

      data.starOpacity = 0;
    } else {
      // Nighttime
      data.topColor = '#0a0a2e';
      data.horizonColor = '#1a1a3e';
      data.bottomColor = '#050510';
      data.starOpacity = 1 - smoothstep(0, 0.1, Math.abs(timeOfDay - 0.75)) * 2;
    }

    // Moon always visible at night
    const moonTime = (timeOfDay + 0.5) % 1;
    data.moonAngle = moonTime * 360;

    // Cloud coverage based on weather
    data.cloudCoverage = 0.2 + dsin(timeOfDay * Math.PI) * 0.3;
    data.cloudOffset = Date.now() * 0.001;

    return data;
  }

  /**
   * Render stars at night.
   */
  getStarData(timeOfDay: number): { x: number; y: number; size: number; opacity: number }[] {
    if (timeOfDay > 0.2 && timeOfDay < 0.8) return [];

    const twinkle = Date.now() * 0.001;
    const baseOpacity = timeOfDay < 0.25
      ? 1 - timeOfDay / 0.25
      : 1 - (1 - timeOfDay) / 0.25;

    return this.starPositions.map((star) => ({
      x: star.x * 10,
      y: star.y * 5,
      size: star.size,
      opacity: baseOpacity * (0.5 + 0.5 * dsin((twinkle * star.twinkleSpeed + star.twinkleOffset) % (Math.PI * 2))),
    }));
  }

  /**
   * Render clouds in the sky.
   */
  getCloudData(_timeOfDay: number): { altitude: number; coverage: number; offset: number }[] {
    return this.cloudData.map((cloud) => ({
      altitude: cloud.altitude,
      coverage: cloud.coverage,
      offset: cloud.offset + Date.now() * cloud.speed * 0.001,
    }));
  }

  /**
   * Get current skybox colors based on time.
   */
  getSkyColors(timeOfDay: number): { top: string; horizon: string; bottom: string } {
    const data = this.setSkybox(timeOfDay);
    return {
      top: data.topColor,
      horizon: data.horizonColor,
      bottom: data.bottomColor,
    };
  }
}

/** Star data for rendering. */
interface Star {
  x: number;
  y: number;
  size: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

/** Cloud layer data. */
interface CloudLayer {
  id: number;
  altitude: number;
  coverage: number;
  speed: number;
  offset: number;
}

/** Linear interpolation for colors. */
function lerpColor(a: string, b: string, t: number): string {
  const ra = parseInt(a.slice(1, 3), 16);
  const ga = parseInt(a.slice(3, 5), 16);
  const ba = parseInt(a.slice(5, 7), 16);
  const rb = parseInt(b.slice(1, 3), 16);
  const gb = parseInt(b.slice(3, 5), 16);
  const bb = parseInt(b.slice(5, 7), 16);

  const r = Math.round(ra + (rb - ra) * t);
  const g = Math.round(ga + (gb - ga) * t);
  const bl = Math.round(ba + (bb - ba) * t);

  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`;
}

/** Smoothstep function. */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
