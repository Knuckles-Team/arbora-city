// GAME-DIALOGUE-TREES-R006
// Display NPC dialogue text in the UI.

import type { DialogueInstance } from './start.js';

export interface DialogueDisplayLine {
  speaker: string;
  text: string;
  nodeId: string;
}

export interface DialogueDisplayState {
  lines: DialogueDisplayLine[];
  activeLine: DialogueDisplayLine | undefined;
  speaker: string;
}

export function buildDisplayState(instance: DialogueInstance): DialogueDisplayState {
  const lastEntry = instance.history[instance.history.length - 1];
  if (!lastEntry) {
    return { lines: [], activeLine: undefined, speaker: '' };
  }

  return {
    lines: instance.history.map((entry) => ({
      speaker: entry.speaker,
      text: entry.text,
      nodeId: entry.nodeId,
    })),
    activeLine: {
      speaker: lastEntry.speaker,
      text: lastEntry.text,
      nodeId: lastEntry.nodeId,
    },
    speaker: lastEntry.speaker,
  };
}

export function getActiveDialogueText(instance: DialogueInstance): string {
  const lastEntry = instance.history[instance.history.length - 1];
  return lastEntry?.text ?? '';
}

export function getSpeakerName(instance: DialogueInstance): string {
  const lastEntry = instance.history[instance.history.length - 1];
  return lastEntry?.speaker ?? '';
}

export function getDialogueHistory(instance: DialogueInstance): DialogueDisplayLine[] {
  return instance.history.map((entry) => ({
    speaker: entry.speaker,
    text: entry.text,
    nodeId: entry.nodeId,
  }));
}
