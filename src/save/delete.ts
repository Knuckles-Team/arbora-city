// <GAME-SAVE-LOAD-R004>-R004
/**
 * Delete a save slot and remove it from the registry.
 * @param slotId - The save slot identifier.
 * @returns True if the slot was deleted.
 */
export async function deleteSlot(slotId: string): Promise<boolean> {
  // Unregister from the listing
  const { unregisterSaveSlot } = await import('../persistence/list.js');
  unregisterSaveSlot(slotId);

  // Remove from create registry
  const { removeSlot } = await import('./create.js');
  removeSlot(slotId);

  // Delete from persistence layer
  const { deleteSave } = await import('../persistence/delete.js');
  const result = await deleteSave(slotId);

  return result;
}
