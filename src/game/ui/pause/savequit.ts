// <CITY-HUD-R028>
// Save and quit — saves game state then quits

export interface SaveQuitConfig {
  onSave: () => void;
  onQuit: () => void;
}

/**
 * Executes save-then-quit sequence.
 */
export function saveAndQuit(config: SaveQuitConfig): void {
  config.onSave();
  config.onQuit();
}
