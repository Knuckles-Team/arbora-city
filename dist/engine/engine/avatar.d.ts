import type { PresenceData } from './types.js';
export type AvatarMode = 'Overview' | 'Street' | 'FirstPerson' | 'Interior' | 'Vehicle';
export type VehicleType = 'car' | 'van' | 'SUV' | 'bus' | 'taxi' | 'police' | 'ambulance' | 'fire' | 'plane' | 'boat';
export type OccupancyState = 'Parked' | 'Occupied' | 'DataDriven' | 'Wrecked';
export interface InputState {
    keys: Record<string, boolean>;
    mouseX: number;
    mouseY: number;
    mouseDeltaX: number;
    mouseDeltaY: number;
    mouseDown: boolean;
    gamepadIndex: number | null;
    touchIds: Map<number, {
        startX: number;
        startY: number;
        curX: number;
        curY: number;
    }>;
    pointerLocked: boolean;
}
export interface AvatarState {
    position: {
        x: number;
        z: number;
        height: number;
    };
    heading: number;
    pitch: number;
    mode: AvatarMode;
    velocity: number;
    vehicleType: VehicleType | null;
    occupancy: OccupancyState | null;
    characterId: string | null;
    input: InputState;
    eyeHeight: number;
}
export declare const defaultInput: InputState;
export declare function getActionBindings(): Record<string, string[]>;
export declare function setActionBinding(action: string, keys: string[]): void;
export declare function resetActionBindings(): void;
export declare function setInput(state: Partial<InputState>): void;
export declare function setInputState(state: InputState): void;
export declare function getInputState(): InputState;
export declare function setMode(mode: AvatarMode): void;
export declare function getMode(): AvatarMode;
export declare function getAvatarState(): AvatarState;
interface VehicleEntity {
    type: VehicleType;
    x: number;
    z: number;
    heading: number;
    occupancy: OccupancyState;
    speed: number;
    wreckTimer: number;
}
export declare function spawnVehicle(type: VehicleType, x: number, z: number): VehicleEntity;
export declare function getVehicles(): readonly VehicleEntity[];
export declare function setVehicleOccupancy(vehicleIdx: number, state: OccupancyState): void;
export declare function wreckVehicle(vehicleIdx: number): void;
export declare function enterVehicle(type: VehicleType): boolean;
export declare function exitVehicle(): boolean;
export declare function tick(dt: number): AvatarState;
export declare function onPresence(cb: (presence: PresenceData) => void): void;
export declare function publishPresence(): PresenceData;
export declare function initAvatar(): void;
export declare function setPosition(x: number, z: number): void;
export declare function setCharacter(charId: string): void;
export declare function setVehicleType(type: VehicleType | null): void;
export {};
//# sourceMappingURL=avatar.d.ts.map