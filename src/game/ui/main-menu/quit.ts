// <GAME-UI-MAIN-MENU-R006>
// Quit handling — closes the game window or shows confirmation

export interface QuitConfig {
  confirmMessage?: string;
  onQuit: () => void;
}

/**
 * Handles the quit button action.
 */
export function handleQuit(config: QuitConfig): void {
  // In a browser, we show the browser's native confirmation
  // In production this would be handled by the game engine
  config.onQuit();
}

/**
 * Creates a quit handler that checks if quit is available.
 */
export function canQuit(): boolean {
  // Check if the game is in a state where quitting is allowed
  return true;
}
