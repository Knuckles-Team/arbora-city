/**
 * @file actions.ts
 * @description `CityAction`: every void method of the `CityActions` seam as a
 * tagged object, so a host drives the city through one `dispatch` call
 * (CITY-PACKAGE-R001.4). The two query methods, `npcDialogue` and `npcNearby`,
 * return values and stay on the seam only.
 */
import type { ActivityMode } from './sim';
import type { LayoutEdit } from './layoutEdit';
import type { CityActions, SelectionHit } from './types';
export type CityAction = {
    type: 'dispatch';
} | {
    type: 'onboard';
    connectorId: string;
} | {
    type: 'focus';
    x: number;
    z: number;
} | {
    type: 'overview';
} | {
    type: 'setSelected';
    hit: SelectionHit | null;
} | {
    type: 'speed';
    value: number;
} | {
    type: 'setActivity';
    mode: ActivityMode;
} | {
    type: 'setView';
    view: '3d' | '2d';
} | {
    type: 'scrub';
    offsetS: number;
} | {
    type: 'setAudio';
    on: boolean;
} | {
    type: 'enterBuilding';
    buildingId: string;
} | {
    type: 'exitInterior';
} | {
    type: 'startTour';
} | {
    type: 'layoutEdit';
    edit: LayoutEdit;
} | {
    type: 'toggleFirstPerson';
} | {
    type: 'openDialogue';
    npcId: string;
} | {
    type: 'sendDialogue';
    npcId: string;
    message: string;
} | {
    type: 'closeDialogue';
} | {
    type: 'confirm';
    planRef: string;
};
/** Apply one action through the seam. `confirm` is handled by the runtime, not the seam. */
export declare function applyAction(actions: CityActions, action: Exclude<CityAction, {
    type: 'confirm';
}>): void;
//# sourceMappingURL=actions.d.ts.map