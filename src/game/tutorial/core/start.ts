// CITY-PROGRESSION-R006.1 — Start the tutorial on first session or via menu

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  type: 'text' | 'challenge' | 'observation';
  durationMs?: number;
}

export interface TutorialState {
  steps: TutorialStep[];
  currentIndex: number;
  completed: boolean;
  started: boolean;
  skipped: boolean;
  currentStep: TutorialStep | null;
}

const defaultSteps: TutorialStep[] = [
  { id: 'intro', title: 'Welcome', description: 'Welcome to the game. Let us teach you the basics.', type: 'text' },
  { id: 'movement', title: 'Movement', description: 'Learn to move with WASD keys.', type: 'challenge' },
  { id: 'combat', title: 'Combat', description: 'Learn to aim and shoot.', type: 'challenge' },
  { id: 'complete', title: 'Complete', description: 'You have completed the tutorial!', type: 'observation' },
];

let state: TutorialState = {
  steps: [...defaultSteps],
  currentIndex: 0,
  completed: false,
  started: false,
  skipped: false,
  currentStep: null,
};

/**
 * Start the tutorial.
 * CITY-PROGRESSION-R006.1
 */
export function startTutorial(): TutorialState {
  state = {
    steps: [...defaultSteps],
    currentIndex: 0,
    completed: false,
    started: true,
    skipped: false,
    currentStep: state.steps[0] ?? null,
  };
  return state;
}

/**
 * Get the current tutorial state.
 */
export function getTutorialState(): TutorialState {
  return state;
}

/**
 * Set custom tutorial steps.
 */
export function setSteps(steps: TutorialStep[]): void {
  state.steps = steps;
}

/**
 * Check if tutorial is active.
 */
export function isTutorialActive(): boolean {
  return state.started && !state.completed && !state.skipped;
}

/**
 * Check if tutorial is completed.
 */
export function isTutorialCompleted(): boolean {
  return state.completed;
}

/**
 * Reset tutorial (for testing).
 */
export function resetTutorial(): void {
  state = { steps: [...defaultSteps], currentIndex: 0, completed: false, started: false, skipped: false, currentStep: null };
}
