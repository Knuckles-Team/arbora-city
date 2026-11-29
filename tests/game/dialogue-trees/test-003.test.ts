// GAME-DIALOGUE-TREES-R003 — Test: Present choices
// T-1003: Choices displayed

import { describe, it, expect } from 'vitest';
import { createDialogueTree, addDialogueNode } from '../../../src/game/dialogue/dialogue/define.js';
import { startDialogue } from '../../../src/game/dialogue/dialogue/start.js';
import { presentChoices, hasAvailableChoices, choiceCount } from '../../../src/game/dialogue/dialogue/choices.js';

describe('GAME-DIALOGUE-TREES-R003 — Present choices', () => {
  it('should return choice texts', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, {
      id: 'node-1',
      text: 'Hello',
      speaker: 'NPC',
      choices: [
        { id: 'c1', text: 'Yes', nextNodeId: 'node-2' },
        { id: 'c2', text: 'No', nextNodeId: 'node-3' },
      ],
    });
    addDialogueNode(tree, { id: 'node-2', text: 'Ok', speaker: 'Player' });
    addDialogueNode(tree, { id: 'node-3', text: 'Bye', speaker: 'Player' });
    const instance = startDialogue(tree);
    const choices = presentChoices(instance, instance.state);
    expect(choices).toEqual(['Yes', 'No']);
  });

  it('should return empty when no choices', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Hello', speaker: 'NPC' });
    const instance = startDialogue(tree);
    const choices = presentChoices(instance, instance.state);
    expect(choices).toHaveLength(0);
  });

  it('should return false for no available choices', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Hello', speaker: 'NPC' });
    const instance = startDialogue(tree);
    expect(hasAvailableChoices(instance, instance.state)).toBe(false);
  });

  it('should return the choice count', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, {
      id: 'node-1',
      text: 'Hello',
      speaker: 'NPC',
      choices: [
        { id: 'c1', text: 'A', nextNodeId: 'n2' },
        { id: 'c2', text: 'B', nextNodeId: 'n3' },
        { id: 'c3', text: 'C', nextNodeId: 'n4' },
      ],
    });
    const instance = startDialogue(tree);
    expect(choiceCount(instance, instance.state)).toBe(3);
  });
});
