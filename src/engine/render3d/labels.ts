// @ts-nocheck
/**
 * Label rendering — nameplates, encoding legend, status glyphs + words.
 *
 * Labels are rendered as canvas textures mapped onto sprite billboards that
 * always face the camera.  Three.js is a peer dependency imported lazily.
 *
 * This module generates the 2D canvas textures and provides the positioning
 * logic.  The actual Three.js sprite creation happens in the buildings module
 * which calls `createLabelTexture`.
 */

// ---------------------------------------------------------------------------
// Type-only imports
// ---------------------------------------------------------------------------

import type { Character, Building, CharacterState } from "../core/types.js";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Default font for nameplates */
const NAME_FONT = "600 36px system-ui, -apple-system, sans-serif";
/** Smaller font for status lines */
const STATUS_FONT = "500 24px system-ui, -apple-system, sans-serif";
/** Small font for encoding legend */
const LEGEND_FONT = "400 22px monospace";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LabelParams {
  /** Primary text (building/character name) */
  text: string;
  /** Secondary line (status, role, etc.) */
  subtext?: string;
  /** Background padding in pixels */
  padding?: number;
  /** Border radius in pixels */
  borderRadius?: number;
  /** Whether to draw a status indicator dot */
  showDot?: boolean;
  /** Dot color (hex) */
  dotColor?: string;
  /** Maximum label width before truncation */
  maxWidth?: number;
  /** Whether this is a building label (affects styling) */
  isBuilding?: boolean;
  /** Economic tier for color coding */
  tier?: "high" | "medium" | "low";
}

export interface LabelTexture {
  /** The canvas element (can be used as a texture source) */
  canvas: HTMLCanvasElement;
  /** Width in CSS pixels */
  width: number;
  /** Height in CSS pixels */
  height: number;
}

// ---------------------------------------------------------------------------
// Building nameplates
// ---------------------------------------------------------------------------

/**
 * Generate a nameplate texture for a building.
 * Shows the building name, optionally a LIVE badge, and a status dot.
 */
export function buildNameplate(params: LabelParams): LabelTexture {
  const {
    text,
    subtext,
    padding = 20,
    borderRadius = 16,
    dotColor = "#888",
    maxWidth = 512,
    isBuilding = true,
    showDot = true,
  } = params;

  // Measure text to compute size
  const ctx = makeMeasureContext();
  ctx.font = NAME_FONT;
  const textW = ctx.measureText(text).width;

  const fontSize = subtext ? 36 : 40;
  const lineH = fontSize * 1.4;
  const lines = 1 + (subtext ? 1 : 0);
  const innerW = Math.min(maxWidth, textW + padding * 2);

  const w = Math.ceil(innerW);
  const h = Math.ceil(lines * lineH + padding * 2);

  const canvas = document.createElement("canvas");
  canvas.width = w * 2;  // 2× for retina
  canvas.height = h * 2;
  const g = canvas.getContext("2d")!;
  g.scale(2, 2);

  // Background
  const bgAlpha = isBuilding ? 0.85 : 0.78;
  g.fillStyle = `rgba(10, 14, 22, ${bgAlpha})`;
  drawRoundedRect(g, 0, 0, w, h, borderRadius);
  g.fill();

  // Border
  g.strokeStyle = dotColor;
  g.lineWidth = 2;
  drawRoundedRect(g, 1, 1, w - 2, h - 2, borderRadius);
  g.stroke();

  // Text
  g.fillStyle = "#ffffff";
  g.font = NAME_FONT;
  g.textBaseline = "top";
  const truncText = truncateText(g, text, w - padding * 2 - (showDot ? 24 : 0));
  g.fillText(truncText, padding, padding);

  // Subtext
  if (subtext) {
    g.font = STATUS_FONT;
    g.fillStyle = "rgba(255,255,255,0.7)";
    const truncSub = truncateText(g, subtext, w - padding * 2);
    g.fillText(truncSub, padding, padding + lineH);
  }

  // Status dot
  if (showDot) {
    const dotX = padding + 4;
    const dotY = h / 2 - 5;
    g.beginPath();
    g.arc(dotX + 6, dotY, 6, 0, Math.PI * 2);
    g.fillStyle = dotColor;
    g.fill();
    // Glow
    g.beginPath();
    g.arc(dotX + 6, dotY, 9, 0, Math.PI * 2);
    g.fillStyle = dotColor.replace(")", ",0.2)").replace("rgb", "rgba");
    g.fill();
  }

  return { canvas, width: w, height: h };
}

// ---------------------------------------------------------------------------
// Character status labels
// ---------------------------------------------------------------------------

/**
 * Map a character state to a dot color and status word.
 */
const STATE_GLYPHS: Record<CharacterState, { color: string; word: string }> = {
  idle:         { color: "#8888cc", word: "idle" },
  tasked:       { color: "#ffaa33", word: "tasked" },
  traveling:    { color: "#66ddaa", word: "moving" },
  working:      { color: "#ffdd44", word: "working" },
  committing:   { color: "#aa77ff", word: "committing" },
  sleeping:     { color: "#445577", word: "sleeping" },
  awaiting:     { color: "#ff6688", word: "waiting" },
  patrolling:   { color: "#66aaff", word: "patrolling" },
};

/**
 * Generate a compact status label for a character.
 * Shows a colored dot + status word.
 */
export function buildCharacterStatus(character: Character): LabelTexture {
  const glyph = STATE_GLYPHS[character.state] || STATE_GLYPHS.idle;

  return buildNameplate({
    text: character.name,
    subtext: glyph.word,
    dotColor: glyph.color,
    showDot: true,
    isBuilding: false,
  });
}

/**
 * Get the visual glyph for a state — just the dot color and label word.
 */
export function stateGlyph(state: CharacterState): { color: string; word: string } {
  return STATE_GLYPHS[state] ?? STATE_GLYPHS.idle;
}

// ---------------------------------------------------------------------------
// Encoding legend
// ---------------------------------------------------------------------------

export interface EncodingEntry {
  symbol: string;
  label: string;
  description: string;
}

const ENCODING_LEGEND: EncodingEntry[] = [
  { symbol: "◆", label: "Core",       description: "Platform core component" },
  { symbol: "▣", label: "Connector",  description: "External service connector" },
  { symbol: "●", label: "Resident",   description: "AI agent / human operator" },
  { symbol: "■", label: "Residential",description: "Residential housing" },
  { symbol: "≋", label: "Water",      description: "Waterfront / shore" },
  { symbol: "∿", label: "Road",       description: "Road network" },
  { symbol: "⚑", label: "Park",       description: "Green space" },
  { symbol: "⚡", label: "Flash",      description: "Active incident" },
];

/**
 * Generate the encoding legend texture shown in the HUD corner.
 */
export function buildEncodingLegend(): LabelTexture {
  const pad = 16;
  const colW = 160;
  const lineH = 24;
  const titleH = 32;
  const gap = 6;

  const rows = ENCODING_LEGEND.length;
  const h = titleH + rows * (lineH + gap) + pad * 2;
  const w = pad * 2 + colW + 8;

  const canvas = document.createElement("canvas");
  canvas.width = w * 2;
  canvas.height = h * 2;
  const g = canvas.getContext("2d")!;
  g.scale(2, 2);

  // Background
  g.fillStyle = "rgba(10, 14, 22, 0.82)";
  drawRoundedRect(g, 0, 0, w, h, 12);
  g.fill();

  // Title
  g.fillStyle = "#ffffff";
  g.font = "600 22px system-ui, sans-serif";
  g.textBaseline = "top";
  g.fillText("Encoding", pad, pad);

  // Entries
  g.font = LEGEND_FONT;
  for (let i = 0; i < rows; i++) {
    const entry = ENCODING_LEGEND[i];
    const y = pad + titleH + 4 + i * (lineH + gap);

    // Symbol column
    g.fillStyle = "#cccccc";
    g.fillText(entry.symbol, pad, y);

    // Label column
    g.fillStyle = "#ffffff";
    g.fillText(entry.label, pad + 20, y);

    // Description (faded)
    g.fillStyle = "rgba(255,255,255,0.45)";
    g.fillText(entry.description, pad + colW + 4, y);
  }

  return { canvas, width: w, height: h };
}

// ---------------------------------------------------------------------------
// Inspector overlay labels
// ---------------------------------------------------------------------------

/**
 * Build a label for the inspector panel when a building or character is
 * selected.  Shows name, role/status, and additional metadata.
 */
export function buildInspectorLabel(
  building?: Building,
  character?: Character,
): { title: string; body: string; color: string } | null {
  if (building) {
    const bodyLines = [
      `Role: ${building.role || "Unknown"}`,
      `Category: ${building.category}`,
      `Online: ${building.online ? "Yes" : "No"}`,
      `Visits: ${building.visits}`,
      building.repo ? `Repo: ${building.repo}` : undefined,
      building.live ? `Live connector` : undefined,
      ...(building.tools?.length ? [`Tools: ${building.tools.join(", ")}`] : []),
      ...(building.rooms?.length ? [`Rooms: ${building.rooms.join(", ")}`] : []),
    ].filter(Boolean);
    return {
      title: building.name,
      body: bodyLines.join("\n"),
      color: "#" + building.color.toString(16).padStart(6, "0"),
    };
  }
  if (character) {
    const glyph = STATE_GLYPHS[character.state];
    const bodyLines = [
      `Role: ${character.role || "Agent"}`,
      `Kind: ${character.kind}`,
      `State: ${glyph.word}`,
      `Mood: ${character.mood}`,
      `Context: ${Math.round(character.context)}%`,
      character.task ? `Task: ${character.task.tool}` : undefined,
      `Events: ${character.events.length}`,
    ].filter(Boolean);
    return {
      title: character.name,
      body: bodyLines.join("\n"),
      color: `hsl(${character.hue * 360}, 70%, 55%)`,
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function makeMeasureContext(): CanvasRenderingContext2D {
  const c = document.createElement("canvas");
  return c.getContext("2d")!;
}

function drawRoundedRect(
  g: CanvasRenderingContext2D,
  x: number, y: number,
  w: number, h: number, r: number,
): void {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function truncateText(
  g: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (g.measureText(text).width <= maxWidth) return text;
  for (let i = text.length - 1; i > 0; i--) {
    if (g.measureText(text.slice(0, i) + "…").width <= maxWidth) {
      return text.slice(0, i) + "…";
    }
  }
  return "…" + text.slice(1);
}
