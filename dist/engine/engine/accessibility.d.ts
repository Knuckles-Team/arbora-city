/**
 * Accessibility settings and helper utilities.
 *
 * Ensures the city is viewable and operable for all users: reduced-motion
 * transitions, non-colour status encoding, audio captions, ARIA helpers,
 * and keyboard navigation regions.  Settings persist in localStorage.
 *
 * @see specs/accessibility/spec.md
 */
export interface AccessibilitySettings {
    reducedMotion: boolean;
    nonColourEncoding: boolean;
    audioCaptions: boolean;
    fontSize: number;
    highContrast: boolean;
    keyboardNav: boolean;
}
/**
 * Build an ARIA role / name string for a city entity.
 *
 * @param kind — entity kind (e.g. "character", "building", "task").
 * @param name — display name.
 * @param detail — extra context (e.g. state or role).
 */
export declare function ariaLabel(kind: string, name: string, detail?: string): string;
/**
 * Return an ARIA live region descriptor for a given event type.
 * Uses non-colour encoding and audio captions when enabled.
 *
 * @param eventType — the event type string.
 * @param refs — refs object (character, building, task names).
 * @param settings — current accessibility settings.
 */
export declare function ariaLiveForEvent(eventType: string, refs: Record<string, string>, settings: AccessibilitySettings): string;
/**
 * Load the current accessibility settings from localStorage.
 */
export declare function loadSettings(): AccessibilitySettings;
/**
 * Save accessibility settings to localStorage.
 *
 * @param settings — the settings object to persist.
 */
export declare function saveSettings(settings: AccessibilitySettings): void;
/**
 * Check if a transition should be a fade instead of a fly.
 * Returns true when reducedMotion is enabled, meaning all visual
 * transitions (building entry, camera moves, panel slides) should
 * use crossfade or opacity animation instead of translate/rotate.
 *
 * @param settings — current accessibility settings.
 * @returns true if reduced motion should be used.
 */
export declare function useReducedMotion(settings: AccessibilitySettings): boolean;
/**
 * Render the CSS transition value appropriate for the current setting.
 *
 * @param settings — current accessibility settings.
 * @returns CSS transition string (e.g. "opacity 0.6s ease" or "transform 0.4s ease").
 */
export declare function transitionFor(settings: AccessibilitySettings): string;
/**
 * Get the glyph and word encoding for a given state.
 *
 * @param state — the state string (character or engine state).
 * @returns an object with glyph (Unicode) and words (plain English).
 *
 * @caption accessibility-encoding — Non-colour state shown as glyph {glyph}
 *   and word {words}. See accessibility captions.
 */
export declare function getEncodingForState(state: string): {
    glyph: string;
    words: string;
};
/**
 * Get the glyph and word encoding for a siren type.
 *
 * @param type — siren type ("fire", "police", "ambulance", "alert").
 * @returns glyph and word pair.
 */
export declare function getEncodingForSiren(type: string): {
    glyph: string;
    words: string;
};
/**
 * Get the direction and text caption for an audio event.
 * Used by the UI to display text captions when audio captions are
 * enabled, ensuring accessibility (CITY-R004 in the original spec).
 *
 * @param audioEvent — the event type string (e.g. "tool.call").
 * @returns direction and text for the caption.
 *
 * @caption accessibility-caption — Audio cue: "{direction}" — {text}.
 */
export declare function getCaptionForAudio(audioEvent: string): {
    direction: string;
    text: string;
};
export interface KeyboardRegion {
    id: string;
    label: string;
    elements: string[];
    enterKey?: string;
}
/**
 * Define keyboard navigation regions for the city UI.
 * Each region groups a set of elements that can be navigated
 * with arrow keys and activated with Enter or Space.
 *
 * @returns an array of keyboard region definitions.
 */
export declare function keyboardRegions(): KeyboardRegion[];
/**
 * Get the current active keyboard region index.
 *
 * @param regions — the full list of regions.
 * @param focus — the current DOM focus element.
 * @returns the index of the region containing focus, or -1.
 */
export declare function activeRegionIndex(regions: KeyboardRegion[], focus: Element | null): number;
/**
 * Map a font size index to a CSS value.
 *
 * @param size — 0 to 3.
 * @returns CSS font-size string.
 */
export declare function fontSizeFor(size: number): string;
/**
 * Apply accessibility settings as CSS custom properties on the root element.
 *
 * @param settings — the settings object.
 */
export declare function applyCSSCustomProperties(settings: AccessibilitySettings): void;
/**
 * Get the cached accessibility settings.  Loads from storage on first call.
 */
export declare function currentSettings(): AccessibilitySettings;
/**
 * Update settings and reapply CSS custom properties.
 *
 * @param updater — function that receives the current settings and returns a
 *                  (possibly partial) update.
 */
export declare function updateSettings(updater: (current: AccessibilitySettings) => Partial<AccessibilitySettings>): void;
//# sourceMappingURL=accessibility.d.ts.map