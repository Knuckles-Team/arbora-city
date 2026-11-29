// Killfeed HUD subsystem public API
// GAME-HUD-KILLFEED

export { createKillfeedEntry, type KillfeedEntryOptions, createKillfeedEntries } from './create';
export { displayKillfeed, getRecentKillfeed, type KillfeedDisplayOptions } from './display';
export { fadeKillfeedEntry, fadeAllKillfeedEntries, type FadeOptions } from './fade';
export { removeKilledEntry, cleanupFadedEntries, removeFaded } from './remove';
