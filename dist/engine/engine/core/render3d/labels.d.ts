/**
 * @file labels.ts
 * @description Canvas-generated textures for the 3D city (part of the
 * render3d/ split, T025): the transient speech bubble the character layer
 * renders above one character for a couple of seconds. Building and
 * character names are screen-space labels (labelLayer.ts, R012.7), not
 * in-scene sprites; the facade maps are the shared trim sheet
 * (trimSheet.ts, R012.2). Every texture here is generated from shared
 * world data — no label owns facts of its own.
 */
import * as THREE from 'three';
export declare function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void;
/** Speech bubble sprite texture. */
export declare function bubbleTexture(text: string): THREE.CanvasTexture;
//# sourceMappingURL=labels.d.ts.map