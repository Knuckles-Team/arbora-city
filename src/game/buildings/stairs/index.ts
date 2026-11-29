// Buildings stairs subsystem public API
// GAME-BUILDINGS-STAIRS

export {
  generateStaircase,
  getBuildingStaircases,
  getStaircasesToFloor,
  type StaircaseLayout,
} from './generate';
export {
  placeElevator,
  getBuildingElevators,
  elevatorCanReachFloor,
  type ElevatorLayout,
} from './elevators';
export {
  navigateStairs,
  type StairResult,
} from './navigate';
export {
  rideElevator,
  type ElevatorRideResult,
} from './ride';
export {
  callElevator,
  type CallResult,
} from './call';
export {
  countBuildingFloors,
  getBuildingFloors,
} from './count';
