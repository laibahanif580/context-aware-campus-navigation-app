import { CAMPUS_BUILDING_PLANS, type CampusIndoorConnection } from "./campus-data";

export interface CampusIndoorRoute {
  buildingId: string;
  startRoomId: string;
  destinationRoomId: string;
  roomIds: string[];
  connections: CampusIndoorConnection[];
  distanceMeters: number;
}

export function calculateIndoorRoute(
  buildingId: string,
  startRoomId: string,
  destinationRoomId: string,
): CampusIndoorRoute | null {
  if (startRoomId === destinationRoomId) return null;

  const building = CAMPUS_BUILDING_PLANS.find((plan) => plan.id === buildingId);
  if (!building) return null;

  const roomIds = building.floors.flatMap((floor) => floor.rooms.map((room) => room.id));
  if (!roomIds.includes(startRoomId) || !roomIds.includes(destinationRoomId)) return null;

  const distances = new Map<string, number>([[startRoomId, 0]]);
  const previous = new Map<string, { roomId: string; connection: CampusIndoorConnection }>();
  const unvisited = new Set(roomIds);

  while (unvisited.size > 0) {
    let currentRoomId: string | null = null;
    let currentDistance = Number.POSITIVE_INFINITY;

    for (const roomId of unvisited) {
      const candidateDistance = distances.get(roomId) ?? Number.POSITIVE_INFINITY;
      if (candidateDistance < currentDistance) {
        currentRoomId = roomId;
        currentDistance = candidateDistance;
      }
    }

    if (currentRoomId === null || !Number.isFinite(currentDistance)) break;
    if (currentRoomId === destinationRoomId) break;
    unvisited.delete(currentRoomId);

    for (const connection of building.connections) {
      const nextRoomId =
        connection.fromRoomId === currentRoomId
          ? connection.toRoomId
          : connection.toRoomId === currentRoomId
            ? connection.fromRoomId
            : null;
      if (nextRoomId === null || !unvisited.has(nextRoomId)) continue;

      const nextDistance = currentDistance + connection.distanceMeters;
      if (nextDistance < (distances.get(nextRoomId) ?? Number.POSITIVE_INFINITY)) {
        distances.set(nextRoomId, nextDistance);
        previous.set(nextRoomId, { roomId: currentRoomId, connection });
      }
    }
  }

  if (!distances.has(destinationRoomId)) return null;

  const roomPath = [destinationRoomId];
  const routeConnections: CampusIndoorConnection[] = [];
  let cursor = destinationRoomId;

  while (cursor !== startRoomId) {
    const previousStep = previous.get(cursor);
    if (!previousStep) return null;
    roomPath.unshift(previousStep.roomId);
    routeConnections.unshift(previousStep.connection);
    cursor = previousStep.roomId;
  }

  return {
    buildingId,
    startRoomId,
    destinationRoomId,
    roomIds: roomPath,
    connections: routeConnections,
    distanceMeters: distances.get(destinationRoomId) ?? 0,
  };
}