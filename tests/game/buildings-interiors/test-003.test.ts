// Test for GAME-BUILDINGS-INTERIORS-R003: Place interior furniture
// GAME-BUILDINGS-INTERIORS-R003

import { placeFurniture, removeFurniture, countFurniture, getFurnitureByType } from '../../../src/game/buildings/interiors/furniture';

describe('GAME-BUILDINGS-INTERIORS-R003: Place interior furniture', () => {
  const createRoom = () => ({
    id: 'room-1',
    buildingId: 'b1',
    floor: 0,
    type: 'default',
    position: { x: 0, z: 0, width: 10, depth: 10, height: 3 },
    doors: [],
    furniture: [] as any[],
    interactiveObjects: [],
    connectedRooms: [],
    isLit: true,
    ambientLight: 0.8,
    pointLights: [],
    spawnedNpcs: [],
  } as any);

  it('places furniture', () => {
    let room = createRoom();
    room = placeFurniture(room, {
      roomId: 'room-1',
      type: 'desk',
      position: { x: 2, z: 3 },
    });
    expect(countFurniture(room)).toBe(1);
  });

  it('removes furniture', () => {
    let room = createRoom();
    room = placeFurniture(room, {
      roomId: 'room-1',
      type: 'desk',
      position: { x: 2, z: 3 },
    });
    room = removeFurniture(room, room.furniture[0].id);
    expect(countFurniture(room)).toBe(0);
  });

  it('gets furniture by type', () => {
    let room = createRoom();
    room = placeFurniture(room, { roomId: 'room-1', type: 'desk', position: { x: 0, z: 0 } });
    room = placeFurniture(room, { roomId: 'room-1', type: 'chair', position: { x: 1, z: 0 } });
    const desks = getFurnitureByType(room, 'desk');
    expect(desks.length).toBe(1);
  });
});
