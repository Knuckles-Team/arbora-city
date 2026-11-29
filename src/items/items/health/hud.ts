// GAME-ITEMS-HEALTH-R004 — Show health on HUD
// spec: GAME-ITEMS-HEALTH-R004

export interface HealthHudDisplay {
  current: number;
  maximum: number;
  percentage: number;
  color: string;
  barVisible: boolean;
  numberVisible: boolean;
  text: string;
  warningFlash: boolean;
}

/**
 * Build the HUD display state for player health.
 * Colors change based on health percentage thresholds.
 */
export function buildHealthHud(current: number, maximum: number): HealthHudDisplay {
  const percentage = maximum > 0 ? (current / maximum) * 100 : 0;

  let color: string;
  if (percentage > 60) {
    color = '#00FF00'; // green
  } else if (percentage > 30) {
    color = '#FFFF00'; // yellow
  } else if (percentage > 0) {
    color = '#FF8800'; // orange
  } else {
    color = '#FF0000'; // red
  }

  return {
    current,
    maximum,
    percentage: Math.round(percentage * 100) / 100,
    color,
    barVisible: true,
    numberVisible: true,
    text: `${current} / ${maximum}`,
    warningFlash: percentage <= 10,
  };
}

/** Format health as colored text for chat or log. */
export function formatHealthText(current: number, maximum: number): string {
  return `[${colorText(current, maximum)}] ${current}/${maximum}`;
}

function colorText(current: number, maximum: number): string {
  const pct = (current / maximum) * 100;
  if (pct > 60) return '🟢';
  if (pct > 30) return '🟡';
  if (pct > 0) return '🟠';
  return '🔴';
}

/** Toggle health bar visibility on HUD. */
export function toggleHealthHud(hud: HealthHudDisplay, visible: boolean): HealthHudDisplay {
  return { ...hud, barVisible: visible, numberVisible: visible };
}
