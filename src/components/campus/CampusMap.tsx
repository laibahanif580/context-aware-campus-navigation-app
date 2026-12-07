import { useEffect, useRef, useState } from "react";

import {
  CAMPUS_LOCATIONS,
  CAMPUS_PATHWAYS,
  type CampusLocation,
} from "@/lib/campus-data";
import { getCampusLocation, type CampusRoute } from "@/lib/campus-routing";

interface CampusMapProps {
  selectedLocationId: string | null;
  startLocationId: string | null;
  route: CampusRoute | null;
  closedPathwayIds: string[];
  onSelectLocation: (location: CampusLocation) => void;
}

export function CampusMap({
  selectedLocationId,
  startLocationId,
  route,
  closedPathwayIds,
  onSelectLocation,
}: CampusMapProps) {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    const element = mapElementRef.current;
    if (!element) return;

    let disposed = false;
    let map: import("leaflet").Map | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const buildMap = async () => {
      try {
        const leafletModule = await import("leaflet");
        if (disposed || !mapElementRef.current) return;

        const leaflet = leafletModule.default;
        const createdMap = leaflet
          .map(mapElementRef.current, {
            zoomControl: true,
            scrollWheelZoom: false,
            attributionControl: true,
            zoomAnimation: false,
            fadeAnimation: false,
            markerZoomAnimation: false,
          })
          .setView([37.42295, -122.08415], 17);
        map = createdMap;

        leaflet
          .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
          })
          .addTo(createdMap);

        const root = getComputedStyle(document.documentElement);
        const routeColor = root.getPropertyValue("--brand-teal").trim();
        const pathColor = root.getPropertyValue("--map-path").trim();
        const closureColor = root.getPropertyValue("--status-error").trim();

        CAMPUS_PATHWAYS.forEach((pathway) => {
          const isClosed = closedPathwayIds.includes(pathway.id);
          if (!isClosed) return;
          const from = getCampusLocation(pathway.from);
          const to = getCampusLocation(pathway.to);
          if (!from || !to) return;

          leaflet
            .polyline([from.coordinates, to.coordinates], {
              color: closureColor,
              dashArray: "7 7",
              opacity: 0.9,
              weight: 5,
            })
            .addTo(createdMap);
        });

        if (route) {
          const routeLocations = route.locationIds
            .map((locationId) => getCampusLocation(locationId))
            .filter((location): location is CampusLocation => location !== null);
          if (routeLocations.length > 1) {
            leaflet
              .polyline(
                routeLocations.map((location) => location.coordinates),
                { color: routeColor, opacity: 0.95, weight: 6 },
              )
              .addTo(createdMap);
          }
        }

        CAMPUS_PATHWAYS.forEach((pathway) => {
          if (closedPathwayIds.includes(pathway.id)) return;
          const from = getCampusLocation(pathway.from);
          const to = getCampusLocation(pathway.to);
          if (!from || !to) return;

          leaflet
            .polyline([from.coordinates, to.coordinates], {
              color: pathColor,
              opacity: 0.3,
              weight: 2,
            })
            .addTo(createdMap);
        });

        CAMPUS_LOCATIONS.forEach((location) => {
          const isSelected = selectedLocationId === location.id;
          const isStart = startLocationId === location.id;
          const marker = leaflet.divIcon({
            className: "campus-marker-host",
            html: `<span class="campus-map-pin${isSelected ? " is-selected" : ""}${isStart ? " is-start" : ""}" aria-hidden="true"></span>`,
            iconSize: [26, 26],
            iconAnchor: [13, 13],
          });

          leaflet
            .marker(location.coordinates, { icon: marker, title: location.name })
            .addTo(createdMap)
            .on("click", () => onSelectLocation(location))
            .bindTooltip(location.name, { direction: "top", offset: [0, -9] });
        });

        const mapBounds = leaflet.latLngBounds(CAMPUS_LOCATIONS.map((location) => location.coordinates));
        createdMap.fitBounds(mapBounds, { padding: [28, 28], maxZoom: 18, animate: false });
        setMapReady(true);
        resizeObserver = new ResizeObserver(() => {
          if (disposed) return;
          createdMap.invalidateSize({ animate: false });
        });
        resizeObserver.observe(element);
      } catch {
        if (!disposed) setMapError(true);
      }
    };

    void buildMap();

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      const activeMap = map;
      map = null;
      activeMap?.stop();
      activeMap?.remove();
    };
  }, [closedPathwayIds, onSelectLocation, route, selectedLocationId, startLocationId]);

  return (
    <div className="relative h-full min-h-72 overflow-hidden rounded-lg border border-border bg-muted">
      <div
        ref={mapElementRef}
        className="campus-leaflet absolute inset-0"
        aria-label="Illustrative Northbridge campus map"
        role="application"
      />
      {!mapReady && !mapError ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-background/70 text-sm text-muted-foreground">
          Loading illustrative map…
        </div>
      ) : null}
      {mapError ? (
        <div className="absolute inset-x-4 bottom-4 rounded-md border border-border bg-card px-3 py-2 text-sm text-muted-foreground shadow-sm">
          The map could not load. Search and route planning are still available.
        </div>
      ) : null}
      <div className="pointer-events-none absolute left-3 top-3 rounded-sm border border-border bg-card/95 px-2 py-1 text-[10px] font-medium uppercase text-muted-foreground">
        Illustrative sample campus
      </div>
    </div>
  );
}