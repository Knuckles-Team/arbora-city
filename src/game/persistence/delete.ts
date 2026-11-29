// spec: GAME-PERSISTENCE-R006
/**
 * Delete a save slot from IndexedDB.
 * @param slotId - The save slot identifier.
 * @returns Whether the deletion was successful.
 */
export async function deleteSave(slotId: string): Promise<boolean> {
  try {
    const { getDB, STORE_NAME } = await import('../persistence/save.js');
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(slotId);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(false);
    });
  } catch {
    return false;
  }
}
