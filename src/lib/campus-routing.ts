import { CAMPUS_LOCATIONS, CAMPUS_PATHWAYS, type CampusPathway, type RouteMode } from "./campus-data";

export const PREFERENCE_PENALTY_METERS = 240;

export interface CampusRoute {
  startId: string;
  destinationId: string;
  mode: RouteMode;
  locationIds: string[];
  pathways: CampusPathway[];
  distanceMeters: number;
  estimatedMinutes: number;
  preferenceMet: boolean;
}

function pathwayCost(pathway: CampusPathway, mode: RouteMode): number {
  if (mode === "covered" && !pathway.isCovered) {
    return pathway.distanceMeters + PREFERENCE_PENALTY_METERS;
  }
  if (mode === "quiet" && !pathway.isQuiet) {
    return pathway.distanceMeters + PREFERENCE_PENALTY_METERS;
  }
  return pathway.distanceMeters;
}

function meetsPreference(pathways: CampusPathway[], mode: RouteMode): boolean {
  if (mode === "covered") return pathways.every((pathway) => pathway.isCovered);
  if (mode === "quiet") return pathways.every((pathway) => pathway.isQuiet);
  if (mode === "stepfree") return pathways.every((pathway) => pathway.isStepFree);
  return true;
}

export function calculateCampusRoute(
  startId: string,
  destinationId: string,
  mode: RouteMode,
  closedPathwayIds: string[] = [],
): CampusRoute | null {
  if (startId === destinationId) return null;

  const startExists = CAMPUS_LOCATIONS.some((location) => location.id === startId);
  const destinationExists = CAMPUS_LOCATIONS.some((location) => location.id === destinationId);
  if (!startExists || !destinationExists) return null;

  const closed = new Set(closedPathwayIds);
  const availablePathways = CAMPUS_PATHWAYS.filter(
    (pathway) =>
      pathway.isOpen &&
      !closed.has(pathway.id) &&
      (mode !== "stepfree" || pathway.isStepFree),
  );

  const costs = new Map<string, number>([[startId, 0]]);
  const previous = new Map<string, { locationId: string; pathway: CampusPathway }>();
  const unvisited = new Set(CAMPUS_LOCATIONS.map((location) => location.id));

  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let currentCost = Number.POSITIVE_INFINITY;

    for (const candidateId of unvisited) {
      const candidateCost = costs.get(candidateId) ?? Number.POSITIVE_INFINITY;
      if (candidateCost < currentCost) {
        currentId = candidateId;
        currentCost = candidateCost;
      }
    }

    if (currentId === null || !Number.isFinite(currentCost)) break;
    if (currentId === destinationId) break;
    unvisited.delete(currentId);

    for (const pathway of availablePathways) {
      const nextId = pathway.from === currentId ? pathway.to : pathway.to === currentId ? pathway.from : null;
      if (nextId === null || !unvisited.has(nextId)) continue;

      const nextCost = currentCost + pathwayCost(pathway, mode);
      if (nextCost < (costs.get(nextId) ?? Number.POSITIVE_INFINITY)) {
        costs.set(nextId, nextCost);
        previous.set(nextId, { locationId: currentId, pathway });
      }
    }
  }

  if (!costs.has(destinationId)) return null;

  const locationIds = [destinationId];
  const pathways: CampusPathway[] = [];
  let cursor = destinationId;

  while (cursor !== startId) {
    const link = previous.get(cursor);
    if (!link) return null;
    pathways.unshift(link.pathway);
    locationIds.unshift(link.locationId);
    cursor = link.locationId;
  }

  const distanceMeters = pathways.reduce((total, pathway) => total + pathway.distanceMeters, 0);

  return {
    startId,
    destinationId,
    mode,
    locationIds,
    pathways,
    distanceMeters,
    estimatedMinutes: Math.max(1, Math.ceil(distanceMeters / 78)),
    preferenceMet: meetsPreference(pathways, mode),
  };
}

export function searchCampusLocations(query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return CAMPUS_LOCATIONS;

  return CAMPUS_LOCATIONS.filter((location) => {
    const searchableText = [
      location.name,
      location.building,
      location.category,
      ...location.searchTerms,
    ]
      .join(" ")
      .toLocaleLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function getCampusLocation(locationId: string) {
  return CAMPUS_LOCATIONS.find((location) => location.id === locationId) ?? null;
}