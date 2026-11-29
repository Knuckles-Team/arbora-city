// <GAME-UI-SETTINGS-MENU-R002>
// Navigate through settings menu options

export type SettingsSection = 'video' | 'audio' | 'input';

export interface SettingsNavigationState {
  currentSection: SettingsSection;
  nextSection: () => SettingsSection;
  prevSection: () => SettingsSection;
  selectSection: (section: SettingsSection) => void;
}

const SECTIONS: SettingsSection[] = ['video', 'audio', 'input'];

/**
 * Creates a navigation state for the settings menu.
 */
export function createSettingsNavigation(): SettingsNavigationState {
  let currentSection = SECTIONS[0];

  const index = (s: SettingsSection): number => SECTIONS.indexOf(s);

  return {
    get currentSection(): SettingsSection { return currentSection; },
    nextSection: (): SettingsSection => {
      currentSection = SECTIONS[(index(currentSection) + 1) % SECTIONS.length];
      return currentSection;
    },
    prevSection: (): SettingsSection => {
      currentSection = SECTIONS[(index(currentSection) - 1 + SECTIONS.length) % SECTIONS.length];
      return currentSection;
    },
    selectSection: (section: SettingsSection): void => {
      if (SECTIONS.includes(section)) {
        currentSection = section;
      }
    },
  };
}
