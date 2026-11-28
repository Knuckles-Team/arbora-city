/**
 * Accessibility settings and helper utilities.
 *
 * Ensures the city is viewable and operable for all users: reduced-motion
 * transitions, non-colour status encoding, audio captions, ARIA helpers,
 * and keyboard navigation regions.  Settings persist in localStorage.
 *
 * @see specs/accessibility/spec.md
 */

// ---- Types ----------------------------------------------------------------

export interface AccessibilitySettings {
  reducedMotion: boolean;    // use fade transitions instead of fly
  nonColourEncoding: boolean; // glyph + word for every status
  audioCaptions: boolean;    // show direction + text for audio cues
  fontSize: number;          // 1 (small) – 3 (large)
  highContrast: boolean;     // stronger visual contrast
  keyboardNav: boolean;      // explicit keyboard-region navigation
}

// ---- Defaults --------------------------------------------------------------

const DEFAULT_SETTINGS: AccessibilitySettings = {
  reducedMotion: false,
  nonColourEncoding: false,
  audioCaptions: true,
  fontSize: 1,
  highContrast: false,
  keyboardNav: true,
};

const STORAGE_KEY = "arbora-city/accessibility";

// ---- Glyph + word encodings ------------------------------------------------

interface StatusGlyph {
  glyph: string;
  words: string;
}

const STATUS_GLYPHS: Record<string, StatusGlyph> = {
  idle: { glyph: "○", words: "idle" },
  tasked: { glyph: "→", words: "tasked" },
  traveling: { glyph: "⟶", words: "traveling" },
  working: { glyph: "⚒", words: "working" },
  committing: { glyph: "◈", words: "committing" },
  sleeping: { glyph: "◎", words: "sleeping" },
  awaiting: { glyph: "⇢", words: "awaiting" },
};

const ENGINE_STATUS_GLYPHS: Record<string, StatusGlyph> = {
  moving: { glyph: "⟶", words: "moving" },
  idling: { glyph: "−", words: "idling" },
  parked: { glyph: "□", words: "parked" },
  stalled: { glyph: "✕", words: "stalled" },
};

const SIREN_STATUS_GLYPHS: Record<string, StatusGlyph> = {
  fire: { glyph: "🔥", words: "fire siren" },
  police: { glyph: "🚨", words: "police siren" },
  ambulance: { glyph: "✚", words: "ambulance siren" },
  alert: { glyph: "⚠", words: "alert tone" },
};

// ---- Audio caption mapping ------------------------------------------------

interface AudioCaption {
  direction: string;
  text: string;
}

const AUDIO_CAPTIONS: Record<string, AudioCaption> = {
  "tool.call": {
    direction: "front-left",
    text: "Tool call started on agent",
  },
  "tool.result": {
    direction: "front-right",
    text: "Tool call succeeded",
  },
  "task.failed": {
    direction: "back",
    text: "Task failed — incident recorded",
  },
  "knowledge.committed": {
    direction: "front",
    text: "Knowledge committed to the vault",
  },
  "character.spawned": {
    direction: "front",
    text: "New character joined the city",
  },
  "character.idle": {
    direction: "front-left",
    text: "Character returned to idle",
  },
  "character.traveling": {
    direction: "front-right",
    text: "Character traveling to destination",
  },
  "building.completed": {
    direction: "front",
    text: "New building completed construction",
  },
  "construction.progress": {
    direction: "front",
    text: "Construction milestone reached",
  },
  "operator.dispatched": {
    direction: "front-left",
    text: "Operator dispatched an agent",
  },
  "asset.verified": {
    direction: "front",
    text: "Asset file verified successfully",
  },
  "asset.failed": {
    direction: "back-left",
    text: "Asset file verification failed",
  },
  "context.compacted": {
    direction: "front-right",
    text: "Agent compacted context at the vault",
  },
  "connector.joined": {
    direction: "front",
    text: "New fleet connector joined",
  },
};

// ---- ARIA helper -----------------------------------------------------------

/**
 * Build an ARIA role / name string for a city entity.
 *
 * @param kind — entity kind (e.g. "character", "building", "task").
 * @param name — display name.
 * @param detail — extra context (e.g. state or role).
 */
export function ariaLabel(kind: string, name: string, detail?: string): string {
  let label = `[${kind}] ${name}`;
  if (detail) {
    label += ` — ${detail}`;
  }
  return label;
}

/**
 * Return an ARIA live region descriptor for a given event type.
 * Uses non-colour encoding and audio captions when enabled.
 *
 * @param eventType — the event type string.
 * @param refs — refs object (character, building, task names).
 * @param settings — current accessibility settings.
 */
export function ariaLiveForEvent(
  eventType: string,
  refs: Record<string, string>,
  settings: AccessibilitySettings,
): string {
  const caption = getCaptionForAudio(eventType);
  const char = refs.character ? refs.character : "";
  const building = refs.building ? refs.building : "";
  const task = refs.task ? refs.task : "";

  let text = caption.text;
  if (settings.nonColourEncoding) {
    // Prepend the encoding glyph + word for the event category
    const glyphInfo = STATUS_GLYPHS[eventType] || STATUS_GLYPHS["idle"];
    text = `${glyphInfo.glyph} ${glyphInfo.words}: ${text}`;
  }

  const parts: string[] = [text];
  if (char) parts.push(`character: ${char}`);
  if (building) parts.push(`building: ${building}`);
  if (task) parts.push(`task: ${task}`);

  return parts.join(". ");
}

// ---- Settings persistence --------------------------------------------------

function readSettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
      if (typeof parsed === "object" && parsed !== null) {
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    }
  } catch {
    /* ignore corrupted storage */
  }
  return { ...DEFAULT_SETTINGS };
}

/**
 * Load the current accessibility settings from localStorage.
 */
export function loadSettings(): AccessibilitySettings {
  return readSettings();
}

/**
 * Save accessibility settings to localStorage.
 *
 * @param settings — the settings object to persist.
 */
export function saveSettings(settings: AccessibilitySettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* quota exceeded */
  }
}

// ---- Reduced motion --------------------------------------------------------

/**
 * Check if a transition should be a fade instead of a fly.
 * Returns true when reducedMotion is enabled, meaning all visual
 * transitions (building entry, camera moves, panel slides) should
 * use crossfade or opacity animation instead of translate/rotate.
 *
 * @param settings — current accessibility settings.
 * @returns true if reduced motion should be used.
 */
export function useReducedMotion(settings: AccessibilitySettings): boolean {
  return settings.reducedMotion;
}

/**
 * Render the CSS transition value appropriate for the current setting.
 *
 * @param settings — current accessibility settings.
 * @returns CSS transition string (e.g. "opacity 0.6s ease" or "transform 0.4s ease").
 */
export function transitionFor(settings: AccessibilitySettings): string {
  if (settings.reducedMotion) {
    return "opacity 0.6s ease";
  }
  return "transform 0.4s ease, opacity 0.4s ease";
}

// ---- Encoding helpers ------------------------------------------------------

/**
 * Get the glyph and word encoding for a given state.
 *
 * @param state — the state string (character or engine state).
 * @returns an object with glyph (Unicode) and words (plain English).
 *
 * @caption accessibility-encoding — Non-colour state shown as glyph {glyph}
 *   and word {words}. See accessibility captions.
 */
export function getEncodingForState(state: string): { glyph: string; words: string } {
  // Check engine states first (moving, idling, parked, stalled)
  if (state in ENGINE_STATUS_GLYPHS) {
    return ENGINE_STATUS_GLYPHS[state];
  }
  // Then character states
  if (state in STATUS_GLYPHS) {
    return STATUS_GLYPHS[state];
  }
  // Fallback
  return { glyph: "·", words: state };
}

/**
 * Get the glyph and word encoding for a siren type.
 *
 * @param type — siren type ("fire", "police", "ambulance", "alert").
 * @returns glyph and word pair.
 */
export function getEncodingForSiren(type: string): { glyph: string; words: string } {
  if (type in SIREN_STATUS_GLYPHS) {
    return SIREN_STATUS_GLYPHS[type];
  }
  return { glyph: "·", words: type };
}

// ---- Audio caption helpers -------------------------------------------------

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
export function getCaptionForAudio(audioEvent: string): { direction: string; text: string } {
  if (audioEvent in AUDIO_CAPTIONS) {
    return AUDIO_CAPTIONS[audioEvent];
  }
  return { direction: "front", text: audioEvent };
}

// ---- Keyboard navigation regions -------------------------------------------

export interface KeyboardRegion {
  id: string;
  label: string;
  elements: string[];   // CSS selectors
  enterKey?: string;    // action on Enter
}

/**
 * Define keyboard navigation regions for the city UI.
 * Each region groups a set of elements that can be navigated
 * with arrow keys and activated with Enter or Space.
 *
 * @returns an array of keyboard region definitions.
 */
export function keyboardRegions(): KeyboardRegion[] {
  return [
    {
      id: "viewport",
      label: "City viewport",
      elements: ["#canvas-holder"],
    },
    {
      id: "event-feed",
      label: "Event feed",
      elements: ["#event-feed", "#event-feed li"],
      enterKey: "focus-selected",
    },
    {
      id: "controls",
      label: "Speed controls",
      elements: ['.speed-btn'],
      enterKey: "toggle-speed",
    },
    {
      id: "inspector",
      label: "Inspector panel",
      elements: ["#inspector", "#inspector button", "#inspector select"],
      enterKey: "inspector-action",
    },
    {
      id: "dispatch",
      label: "Dispatch controls",
      elements: ["#dispatch-btn", "#onboard-btn"],
      enterKey: "dispatch",
    },
  ];
}

/**
 * Get the current active keyboard region index.
 *
 * @param regions — the full list of regions.
 * @param focus — the current DOM focus element.
 * @returns the index of the region containing focus, or -1.
 */
export function activeRegionIndex(
  regions: KeyboardRegion[],
  focus: Element | null,
): number {
  if (!focus) return -1;

  for (let i = 0; i < regions.length; i++) {
    for (const sel of regions[i].elements) {
      try {
        if (focus.matches(sel) || focus.closest(sel)) {
          return i;
        }
      } catch {
        /* invalid selector — skip */
      }
    }
  }
  return -1;
}

// ---- Font size helpers -----------------------------------------------------

const FONT_SIZES: Record<number, string> = {
  0: "small",
  1: "medium",
  2: "large",
  3: "x-large",
};

/**
 * Map a font size index to a CSS value.
 *
 * @param size — 0 to 3.
 * @returns CSS font-size string.
 */
export function fontSizeFor(size: number): string {
  const clamped = Math.max(0, Math.min(3, size));
  return FONT_SIZES[clamped] || FONT_SIZES[1];
}

/**
 * Apply accessibility settings as CSS custom properties on the root element.
 *
 * @param settings — the settings object.
 */
export function applyCSSCustomProperties(settings: AccessibilitySettings): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  root.style.setProperty("--arba-font-scale", String(fontSizeFor(settings.fontSize)));
  root.style.setProperty("--arba-motion", settings.reducedMotion ? "reduce" : "full");
  root.style.setProperty("--arba-contrast", settings.highContrast ? "high" : "normal");
  root.style.setProperty("--arba-encoding", settings.nonColourEncoding ? "glyph-word" : "colour");
}

// ---- Module-level state for the current settings ---------------------------

let _currentSettings: AccessibilitySettings | null = null;

/**
 * Get the cached accessibility settings.  Loads from storage on first call.
 */
export function currentSettings(): AccessibilitySettings {
  if (!_currentSettings) {
    _currentSettings = loadSettings();
  }
  return _currentSettings;
}

/**
 * Update settings and reapply CSS custom properties.
 *
 * @param updater — function that receives the current settings and returns a
 *                  (possibly partial) update.
 */
export function updateSettings(updater: (current: AccessibilitySettings) => Partial<AccessibilitySettings>): void {
  if (!_currentSettings) {
    _currentSettings = loadSettings();
  }
  const patch = updater(_currentSettings);
  _currentSettings = { ..._currentSettings, ...patch };
  saveSettings(_currentSettings);
  applyCSSCustomProperties(_currentSettings);
}
