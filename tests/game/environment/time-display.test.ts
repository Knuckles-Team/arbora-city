import { describe, it, expect } from 'vitest';
import { TimeDisplay, ClockFormat } from '../../../src/game/environment/time-display/time-display';

describe('GAME-ENVIRONMENT-TIME-DISPLAY-R001 — Clock display', () => {
  it('should display time', () => {
    const display = new TimeDisplay();
    const time = display.displayTime(14, 30);
    expect(time).toBe('14:30');
  });

  it('should hide when invisible', () => {
    const display = new TimeDisplay();
    display.setVisible(false);
    expect(display.displayTime(10, 0)).toBe('');
  });
});

describe('GAME-ENVIRONMENT-TIME-DISPLAY-R002 — Clock format', () => {
  it('should display 12-hour format', () => {
    const display = new TimeDisplay();
    display.setFormat(ClockFormat.Hour12);
    expect(display.displayTime(14, 30)).toBe('2:30 PM');
  });

  it('should display 24-hour format', () => {
    const display = new TimeDisplay();
    display.setFormat(ClockFormat.Hour24);
    expect(display.displayTime(14, 30)).toBe('14:30');
  });
});

describe('GAME-ENVIRONMENT-TIME-DISPLAY-R003 — Clock placement', () => {
  it('should place clock on minimap', () => {
    const display = new TimeDisplay();
    display.setMinimapPosition();
    expect(display.getPosition()).toBe('minimap');
  });

  it('should default to top right', () => {
    const display = new TimeDisplay();
    expect(display.getPosition()).toBe('top_right');
  });
});
