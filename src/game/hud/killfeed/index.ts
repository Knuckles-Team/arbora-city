// Killfeed HUD subsystem public API
// GAME-HUD-KILLFEED

export { createKillfeedEntry, KillfeedEntryOptions, createKillfeedEntries } from './create';
export { displayKillfeed, getRecentKillfeed, KillfeedDisplayOptions } from './display';
export { fadeKillfeedEntry, fadeAllKillfeedEntries, FadeOptions } from './fade';
export { removeKilledEntry, cleanupFadedEntries, removeFaded } from './remove';
