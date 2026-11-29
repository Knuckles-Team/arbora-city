// GAME-SERVER-CREATION-R001 — Server creation wizard flow

export interface WizardStep {
  /** Step identifier */
  id: string;
  /** Human-readable step title */
  title: string;
  /** Step description */
  description: string;
  /** Whether this step is required */
  required: boolean;
  /** Dependencies on other steps */
  dependencies: string[];
}

export interface WizardState {
  /** Current step index */
  currentStepIndex: number;
  /** User input at each step */
  stepData: Record<string, unknown>;
  /** Whether validation has passed for the current step */
  validated: boolean;
  /** Error messages, if any */
  errors: string[];
  /** Whether the wizard is complete */
  complete: boolean;
}

/** Built-in wizard steps */
export const WIZARD_STEPS: WizardStep[] = [
  { id: 'template', title: 'Select Template', description: 'Choose a server template or start from scratch', required: false, dependencies: [] },
  { id: 'name', title: 'Server Name', description: 'Give your server a name', required: true, dependencies: [] },
  { id: 'capacity', title: 'Player Capacity', description: 'Set the maximum number of players', required: true, dependencies: [] },
  { id: 'gameMode', title: 'Game Mode', description: 'Select the game mode and ruleset', required: true, dependencies: [] },
  { id: 'map', title: 'Map Selection', description: 'Choose the game map', required: true, dependencies: ['gameMode'] },
  { id: 'advanced', title: 'Advanced Settings', description: 'Configure additional settings', required: false, dependencies: [] },
  { id: 'review', title: 'Review & Deploy', description: 'Review your settings before deployment', required: true, dependencies: ['capacity', 'gameMode', 'map'] },
];

/** Server creation wizard — guides users through server setup */
export class ServerCreationWizard {
  private state: WizardState;

  constructor(initialTemplate?: string) {
    this.state = {
      currentStepIndex: 0,
      stepData: initialTemplate ? { template: initialTemplate } : {},
      validated: false,
      errors: [],
      complete: false,
    };
  }

  /** Get the current step */
  getCurrentStep(): WizardStep {
    return WIZARD_STEPS[this.state.currentStepIndex];
  }

  /** Get all steps */
  getSteps(): WizardStep[] {
    return [...WIZARD_STEPS];
  }

  /** Get current progress (0-1) */
  get progress(): number {
    return Math.min(1, this.state.currentStepIndex / (WIZARD_STEPS.length - 1));
  }

  /** Move to the next step after validation */
  next(): { success: boolean; errors?: string[] } {
    const errors = this.validateCurrentStep();
    if (errors.length > 0) {
      return { success: false, errors };
    }

    this.state.currentStepIndex++;
    this.state.validated = true;
    this.state.errors = [];

    if (this.state.currentStepIndex >= WIZARD_STEPS.length) {
      this.state.complete = true;
    }

    return { success: true };
  }

  /** Go back to the previous step */
  previous(): boolean {
    if (this.state.currentStepIndex <= 0) return false;
    this.state.currentStepIndex--;
    this.state.validated = false;
    return true;
  }

  /** Set data for the current step */
  setData(stepId: string, data: unknown): void {
    this.state.stepData[stepId] = data;
  }

  /** Get data for a specific step */
  getData(stepId: string): unknown {
    return this.state.stepData[stepId];
  }

  /** Validate the current step */
  private validateCurrentStep(): string[] {
    const errors: string[] = [];
    const step = WIZARD_STEPS[this.state.currentStepIndex];

    if (step.required) {
      if (step.id === 'name') {
        const name = this.state.stepData['name'] as string;
        if (!name || name.trim().length === 0) {
          errors.push('Server name is required');
        } else if (name.length > 64) {
          errors.push('Server name must be 64 characters or less');
        }
      } else if (step.id === 'capacity') {
        const capacity = this.state.stepData['capacity'] as number;
        if (typeof capacity !== 'number' || capacity < 1 || capacity > 1024) {
          errors.push('Player capacity must be between 1 and 1024');
        }
      } else if (step.id === 'gameMode') {
        const mode = this.state.stepData['gameMode'] as string;
        if (!mode) errors.push('Game mode is required');
      } else if (step.id === 'map') {
        const map = this.state.stepData['map'] as string;
        if (!map) errors.push('Map selection is required');
      }
    }

    // Check dependencies
    for (const dep of step.dependencies) {
      if (this.state.stepData[dep] === undefined || this.state.stepData[dep] === '') {
        errors.push(`Dependency '${dep}' has not been configured`);
      }
    }

    return errors;
  }

  /** Build a server config from the current wizard state */
  buildConfig(): Record<string, unknown> | null {
    if (!this.state.complete) return null;

    return {
      name: this.state.stepData['name'] as string,
      maxPlayers: this.state.stepData['capacity'] as number,
      gameMode: this.state.stepData['gameMode'] as string,
      map: this.state.stepData['map'] as string,
      template: this.state.stepData['template'] as string,
      advanced: this.state.stepData['advanced'] as Record<string, unknown>,
    };
  }

  /** Reset the wizard */
  reset(): void {
    this.state = {
      currentStepIndex: 0,
      stepData: {},
      validated: false,
      errors: [],
      complete: false,
    };
  }

  /** Check if a step is complete */
  isStepComplete(stepId: string): boolean {
    return stepId in this.state.stepData && !!this.state.stepData[stepId];
  }

  /** Get step completion status for all steps */
  getStepStatus(): Record<string, boolean> {
    const status: Record<string, boolean> = {};
    for (const step of WIZARD_STEPS) {
      status[step.id] = this.isStepComplete(step.id);
    }
    return status;
  }
}
