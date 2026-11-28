// ---- Interior generation ---------------------------------------------------
/**
 * Generate an interior scene description for a building.  The interior is
 * a simple rectangular room-stage whose door positions match the exterior
 * doors, and whose rooms come from the building's `rooms` array.
 */
function generateInterior(building) {
    // A building must have at least one room to be enterable.
    if (building.rooms.length === 0)
        return null;
    const exteriorDoor = building.door ? { x: building.door.x, z: building.door.z } : { x: building.x, z: building.z };
    // Door positions inside the interior: a central position on the floor.
    // The interior room stage is 12 × 9 (matching scene.ts), and the player
    // appears near the door side after entering.
    const doorPositions = [{ x: 0, z: 3.8 }];
    return {
        buildingId: building.id,
        doorPositions,
        exteriorDoorPositions: [exteriorDoor],
        floorHeight: 0,
        ceilingHeight: 5.5,
        rooms: building.rooms,
        category: building.category,
        name: building.name,
    };
}
// ---- Builder ---------------------------------------------------------------
export function createEnterableBuildingSystem() {
    let buildings = {};
    let interiors = null;
    // Current interior state.
    let enteredBuildingId = null;
    let enteredInteriorCamera = null;
    // Exterior camera state (set before entering enterable mode).
    let exteriorCamX = 0;
    let exteriorCamZ = 0;
    let exteriorCamYaw = 0;
    // ---- Private helpers --------------------------------------------------
    function resolveInteriors() {
        if (interiors)
            return;
        interiors = new Map();
        for (const b of Object.values(buildings)) {
            const info = generateInterior(b);
            if (info)
                interiors.set(b.id, info);
        }
    }
    return {
        getDoors(buildingId) {
            if (!(buildingId in buildings))
                return [];
            const b = buildings[buildingId];
            const door = b.door ? { x: b.door.x, z: b.door.z } : { x: b.x, z: b.z };
            return [
                {
                    position: door,
                    doorIndex: 0,
                    buildingId,
                    interiorLevel: 0,
                },
            ];
        },
        getInterior(buildingId) {
            resolveInteriors();
            if (!interiors)
                return null;
            return interiors.get(buildingId) ?? null;
        },
        canEnter(buildingId) {
            if (!(buildingId in buildings))
                return false;
            if (interiors === null)
                resolveInteriors();
            return interiors?.has(buildingId) ?? false;
        },
        enter(buildingId, _doorIndex) {
            if (!(buildingId in buildings))
                return null;
            if (interiors === null)
                resolveInteriors();
            const interior = (interiors ?? null)?.get(buildingId) ?? null;
            if (!interior)
                return null;
            enteredBuildingId = buildingId;
            enteredInteriorCamera = {
                position: { x: exteriorCamX, z: exteriorCamZ },
                height: 0,
                yaw: exteriorCamYaw,
            };
            // The player appears at the door position in the interior.
            // We don't return an exterior state here — the renderer handles the
            // transition to the interior view directly.
            return enteredInteriorCamera;
        },
        exit() {
            if (!enteredInteriorCamera)
                return null;
            const state = enteredInteriorCamera;
            enteredBuildingId = null;
            enteredInteriorCamera = null;
            return state;
        },
        inside() {
            return enteredBuildingId !== null;
        },
        currentBuilding() {
            return enteredBuildingId;
        },
        init(buildingsInput) {
            buildings = buildingsInput;
            interiors = null; // invalidate cache
            enteredBuildingId = null;
            enteredInteriorCamera = null;
        },
        setExteriorCamera(x, z, yaw) {
            exteriorCamX = x;
            exteriorCamZ = z;
            exteriorCamYaw = yaw;
        },
        dispose() {
            buildings = {};
            interiors = null;
            enteredBuildingId = null;
            enteredInteriorCamera = null;
        },
    };
}
//# sourceMappingURL=enterBuildings.js.map